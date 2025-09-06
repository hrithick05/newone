import express from 'express';
import passport from 'passport';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import { supabaseAdmin } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';
import { config } from '../config.js';

const router = express.Router();

// Validation middleware
const validateRegistration = [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
];

const validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

// Register new user
router.post('/register', validateRegistration, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation Error',
        message: errors.array()[0].msg,
        details: errors.array(),
      });
    }

    const { name, username, email, password } = req.body;

    // Check if user already exists
    const { data: existingUser, error: checkError } = await supabaseAdmin
      .from('users')
      .select('id')
      .or(`email.eq.${email},username.eq.${username}`)
      .single();

    if (existingUser) {
      return res.status(400).json({
        error: 'User Already Exists',
        message: 'A user with this email or username already exists',
      });
    }

    // Hash password
    const saltRounds = 12;
    const password_hash = await bcrypt.hash(password, saltRounds);

    // Create new user
    const { data: newUser, error: createError } = await supabaseAdmin
      .from('users')
      .insert({
        name,
        username,
        email,
        password_hash,
        is_active: true,
        last_login: new Date().toISOString(),
        login_count: 1,
      })
      .select()
      .single();

    if (createError) {
      console.error('Error creating user:', createError);
      return res.status(500).json({
        error: 'Registration Failed',
        message: 'Failed to create user account',
      });
    }

    // Create default subscription
    await supabaseAdmin
      .from('subscriptions')
      .insert({
        user_id: newUser.id,
        plan: 'free',
        status: 'active',
        start_date: new Date().toISOString(),
      });

    // Create profile
    await supabaseAdmin
      .from('profiles')
      .insert({
        user_id: newUser.id,
        preferences: {},
      });

    // Format user data for response
    const userResponse = {
      id: newUser.id,
      email: newUser.email,
      username: newUser.username,
      name: newUser.name,
      avatar: newUser.avatar_url,
      isActive: newUser.is_active,
      lastLogin: newUser.last_login,
      loginCount: newUser.login_count,
      createdAt: newUser.created_at,
      updatedAt: newUser.updated_at,
      subscription: {
        plan: 'free',
        status: 'active',
        startDate: new Date().toISOString(),
      },
    };

    // Auto-login after registration
    req.login(userResponse, (err) => {
      if (err) {
        console.error('Auto-login error:', err);
        return res.status(500).json({
          error: 'Registration Successful',
          message: 'Account created but auto-login failed',
          user: userResponse,
        });
      }

      res.status(201).json({
        message: 'Registration successful',
        user: userResponse,
      });
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Registration failed',
    });
  }
});

// Login user
router.post('/login', validateLogin, (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation Error',
      message: errors.array()[0].msg,
      details: errors.array(),
    });
  }

  passport.authenticate('local', (err, user, info) => {
    if (err) {
      console.error('Login error:', err);
      return res.status(500).json({
        error: 'Login Failed',
        message: 'Internal server error during login',
      });
    }

    if (!user) {
      return res.status(401).json({
        error: 'Login Failed',
        message: info?.message || 'Invalid email or password',
      });
    }

    req.login(user, (loginErr) => {
      if (loginErr) {
        console.error('Session creation error:', loginErr);
        return res.status(500).json({
          error: 'Login Failed',
          message: 'Failed to create user session',
        });
      }

      res.json({
        message: 'Login successful',
        user: user,
      });
    });
  })(req, res, next);
});

// Google OAuth routes
router.get('/google', passport.authenticate('google', {
  scope: ['profile', 'email'],
}));

router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: '/login' }),
  (req, res) => {
    // Successful authentication, redirect to frontend
    const frontendUrl = config.server.frontendUrl;
    res.redirect(`${frontendUrl}/dashboard`);
  }
);

// Get current user
router.get('/me', requireAuth, async (req, res) => {
  try {
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select(`
        *,
        subscriptions (
          plan,
          status,
          start_date,
          end_date
        )
      `)
      .eq('id', req.user.id)
      .single();

    if (error || !user) {
      return res.status(404).json({
        error: 'User Not Found',
        message: 'User not found',
      });
    }

    const userResponse = {
      id: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
      avatar: user.avatar_url,
      isActive: user.is_active,
      lastLogin: user.last_login,
      loginCount: user.login_count,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
      subscription: {
        plan: user.subscriptions?.[0]?.plan || 'free',
        status: user.subscriptions?.[0]?.status || 'inactive',
        startDate: user.subscriptions?.[0]?.start_date,
        endDate: user.subscriptions?.[0]?.end_date,
      },
    };

    res.json({
      authenticated: true,
      user: userResponse,
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get user information',
    });
  }
});

// Logout user
router.post('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).json({
        error: 'Logout Failed',
        message: 'Failed to logout',
      });
    }

    req.session.destroy((sessionErr) => {
      if (sessionErr) {
        console.error('Session destroy error:', sessionErr);
        return res.status(500).json({
          error: 'Logout Failed',
          message: 'Failed to destroy session',
        });
      }

      res.clearCookie('connect.sid');
      res.json({
        message: 'Logout successful',
      });
    });
  });
});

// Check authentication status
router.get('/status', (req, res) => {
  if (req.isAuthenticated()) {
    res.json({
      authenticated: true,
      user: req.user,
    });
  } else {
    res.json({
      authenticated: false,
      user: null,
    });
  }
});

export default router;
