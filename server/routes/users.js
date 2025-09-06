import express from 'express';
import { body, validationResult } from 'express-validator';
import { supabaseAdmin } from '../config/supabase.js';
import { requireAuth, requireAdmin, checkSubscription } from '../middleware/auth.js';

const router = express.Router();

// Get all users (admin only)
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { data: users, error } = await supabaseAdmin
      .from('users')
      .select(`
        id,
        email,
        username,
        name,
        avatar_url,
        is_active,
        last_login,
        login_count,
        created_at,
        subscriptions (
          plan,
          status
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching users:', error);
      return res.status(500).json({
        error: 'Failed to fetch users',
        message: 'Database error',
      });
    }

    const formattedUsers = users.map(user => ({
      id: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
      avatar: user.avatar_url,
      isActive: user.is_active,
      lastLogin: user.last_login,
      loginCount: user.login_count,
      createdAt: user.created_at,
      subscription: {
        plan: user.subscriptions?.[0]?.plan || 'free',
        status: user.subscriptions?.[0]?.status || 'inactive',
      },
    }));

    res.json({
      users: formattedUsers,
      total: formattedUsers.length,
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch users',
    });
  }
});

// Get user by ID
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Users can only view their own profile unless they're admin
    if (req.user.id !== id && req.user.subscription?.plan !== 'premium') {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Access denied',
      });
    }

    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select(`
        *,
        profiles (
          phone,
          address,
          preferences
        ),
        subscriptions (
          plan,
          status,
          start_date,
          end_date
        )
      `)
      .eq('id', id)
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
      profile: user.profiles?.[0] || {},
      subscription: {
        plan: user.subscriptions?.[0]?.plan || 'free',
        status: user.subscriptions?.[0]?.status || 'inactive',
        startDate: user.subscriptions?.[0]?.start_date,
        endDate: user.subscriptions?.[0]?.end_date,
      },
    };

    res.json(userResponse);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch user',
    });
  }
});

// Update user profile
router.put('/:id', requireAuth, [
  body('name').optional().trim().isLength({ min: 2 }),
  body('username').optional().trim().isLength({ min: 3 }),
  body('email').optional().isEmail().normalizeEmail(),
], async (req, res) => {
  try {
    const { id } = req.params;
    
    // Users can only update their own profile
    if (req.user.id !== id) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only update your own profile',
      });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation Error',
        message: errors.array()[0].msg,
        details: errors.array(),
      });
    }

    const { name, username, email, avatar } = req.body;
    const updateData = {};

    if (name) updateData.name = name;
    if (username) updateData.username = username;
    if (email) updateData.email = email;
    if (avatar) updateData.avatar_url = avatar;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        error: 'No Updates',
        message: 'No valid fields to update',
      });
    }

    // Check if username or email already exists (if being updated)
    if (username || email) {
      const { data: existingUser, error: checkError } = await supabaseAdmin
        .from('users')
        .select('id')
        .or(`email.eq.${email || ''},username.eq.${username || ''}`)
        .neq('id', id)
        .single();

      if (existingUser) {
        return res.status(400).json({
          error: 'Conflict',
          message: 'Username or email already exists',
        });
      }
    }

    const { data: updatedUser, error } = await supabaseAdmin
      .from('users')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating user:', error);
      return res.status(500).json({
        error: 'Update Failed',
        message: 'Failed to update user profile',
      });
    }

    const userResponse = {
      id: updatedUser.id,
      email: updatedUser.email,
      username: updatedUser.username,
      name: updatedUser.name,
      avatar: updatedUser.avatar_url,
      isActive: updatedUser.is_active,
      lastLogin: updatedUser.last_login,
      loginCount: updatedUser.login_count,
      createdAt: updatedUser.created_at,
      updatedAt: updatedUser.updated_at,
    };

    res.json({
      message: 'Profile updated successfully',
      user: userResponse,
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to update user profile',
    });
  }
});

// Delete user (admin only)
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent admin from deleting themselves
    if (req.user.id === id) {
      return res.status(400).json({
        error: 'Invalid Operation',
        message: 'You cannot delete your own account',
      });
    }

    const { error } = await supabaseAdmin
      .from('users')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting user:', error);
      return res.status(500).json({
        error: 'Delete Failed',
        message: 'Failed to delete user',
      });
    }

    res.json({
      message: 'User deleted successfully',
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to delete user',
    });
  }
});

// Update user subscription (admin only)
router.put('/:id/subscription', requireAuth, requireAdmin, [
  body('plan').isIn(['free', 'basic', 'standard', 'premium']),
  body('status').isIn(['active', 'inactive', 'cancelled']),
], async (req, res) => {
  try {
    const { id } = req.params;
    const { plan, status, startDate, endDate } = req.body;

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation Error',
        message: errors.array()[0].msg,
        details: errors.array(),
      });
    }

    const subscriptionData = {
      plan,
      status,
      start_date: startDate || new Date().toISOString(),
      end_date: endDate,
    };

    const { data: subscription, error } = await supabaseAdmin
      .from('subscriptions')
      .upsert({
        user_id: id,
        ...subscriptionData,
      })
      .select()
      .single();

    if (error) {
      console.error('Error updating subscription:', error);
      return res.status(500).json({
        error: 'Update Failed',
        message: 'Failed to update subscription',
      });
    }

    res.json({
      message: 'Subscription updated successfully',
      subscription: {
        plan: subscription.plan,
        status: subscription.status,
        startDate: subscription.start_date,
        endDate: subscription.end_date,
      },
    });
  } catch (error) {
    console.error('Update subscription error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to update subscription',
    });
  }
});

// Get user statistics (admin only)
router.get('/stats/overview', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { data: stats, error } = await supabaseAdmin
      .from('users')
      .select(`
        id,
        is_active,
        created_at,
        subscriptions (
          plan,
          status
        )
      `);

    if (error) {
      console.error('Error fetching stats:', error);
      return res.status(500).json({
        error: 'Failed to fetch statistics',
        message: 'Database error',
      });
    }

    const totalUsers = stats.length;
    const activeUsers = stats.filter(user => user.is_active).length;
    const premiumUsers = stats.filter(user => 
      user.subscriptions?.[0]?.plan === 'premium' && 
      user.subscriptions?.[0]?.status === 'active'
    ).length;
    const totalLogins = stats.reduce((sum, user) => sum + (user.login_count || 0), 0);

    res.json({
      totalUsers,
      activeUsers,
      premiumUsers,
      totalLogins,
      inactiveUsers: totalUsers - activeUsers,
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch statistics',
    });
  }
});

// ===========================================
// SUBSCRIPTION TEST ROUTES
// ===========================================

// Get user's subscription status
router.get('/subscription', requireAuth, async (req, res) => {
  try {
    console.log('Fetching subscription for user:', req.user.id);
    console.log('User data:', req.user);
    
    // Use subscription data from req.user (already fetched by deserializeUser)
    const subscriptionData = req.user.subscription || {
      plan: 'free',
      status: 'inactive',
      start_date: null,
      end_date: null
    };

    console.log('Returning subscription data:', subscriptionData);

    res.json({
      subscription: subscriptionData,
      isActive: subscriptionData.status === 'active',
      isPremium: subscriptionData.plan === 'premium',
      isExpired: subscriptionData.end_date && new Date(subscriptionData.end_date) < new Date()
    });
  } catch (error) {
    console.error('Get subscription error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch subscription',
    });
  }
});

// Premium features (requires premium subscription)
router.get('/premium-features', requireAuth, checkSubscription('premium'), async (req, res) => {
  try {
    res.json({
      message: 'Welcome to Premium Features!',
      features: [
        'Advanced Analytics',
        'Unlimited Bill Storage',
        'Priority Support',
        'Custom Categories',
        'Export to PDF',
        'Email Notifications',
        'API Access'
      ],
      user: {
        id: req.user.id,
        email: req.user.email,
        name: req.user.name
      },
      subscription: {
        plan: 'premium',
        status: 'active'
      }
    });
  } catch (error) {
    console.error('Premium features error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to access premium features',
    });
  }
});

// Basic features (free tier)
router.get('/basic-features', requireAuth, checkSubscription('free'), async (req, res) => {
  try {
    res.json({
      message: 'Welcome to Basic Features!',
      features: [
        'Basic Bill Management',
        'Up to 10 Bills',
        'Basic Categories',
        'Email Support'
      ],
      user: {
        id: req.user.id,
        email: req.user.email,
        name: req.user.name
      },
      subscription: {
        plan: 'free',
        status: 'active'
      }
    });
  } catch (error) {
    console.error('Basic features error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to access basic features',
    });
  }
});

// Test subscription upgrade
router.post('/upgrade-subscription', requireAuth, async (req, res) => {
  try {
    const { plan = 'premium' } = req.body;
    
    // Check if user already has a subscription
    const { data: existingSub, error: checkError } = await supabaseAdmin
      .from('subscriptions')
      .select('*')
      .eq('user_id', req.user.id)
      .single();

    if (existingSub) {
      // Update existing subscription
      const { error: updateError } = await supabaseAdmin
        .from('subscriptions')
        .update({
          plan: plan,
          status: 'active',
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        })
        .eq('user_id', req.user.id);

      if (updateError) {
        console.error('Error updating subscription:', updateError);
        return res.status(500).json({
          error: 'Failed to update subscription',
          message: 'Database error',
        });
      }
    } else {
      // Create new subscription
      const { error: createError } = await supabaseAdmin
        .from('subscriptions')
        .insert({
          user_id: req.user.id,
          plan: plan,
          status: 'active',
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        });

      if (createError) {
        console.error('Error creating subscription:', createError);
        return res.status(500).json({
          error: 'Failed to create subscription',
          message: 'Database error',
        });
      }
    }

    res.json({
      message: `Subscription upgraded to ${plan}!`,
      subscription: {
        plan: plan,
        status: 'active',
        start_date: new Date().toISOString(),
        end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      }
    });
  } catch (error) {
    console.error('Upgrade subscription error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to upgrade subscription',
    });
  }
});

export default router;
