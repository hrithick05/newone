import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { supabaseAdmin } from './supabase.js';
import bcrypt from 'bcryptjs';
import { config } from '../config.js';

// Local Strategy for email/password authentication
passport.use(new LocalStrategy(
  {
    usernameField: 'email',
    passwordField: 'password',
  },
  async (email, password, done) => {
    try {
      // Get user from Supabase
      const { data: user, error } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('email', email)
        .eq('is_active', true)
        .single();

      if (error || !user) {
        return done(null, false, { message: 'Invalid email or password' });
      }

      // Check password hash
      if (!user.password_hash || !await bcrypt.compare(password, user.password_hash)) {
        return done(null, false, { message: 'Invalid email or password' });
      }

      // Update last login and login count
      await supabaseAdmin
        .from('users')
        .update({
          last_login: new Date().toISOString(),
          login_count: user.login_count + 1,
        })
        .eq('id', user.id);

      return done(null, user);
    } catch (error) {
      console.error('Local strategy error:', error);
      return done(error);
    }
  }
));

// Google OAuth Strategy
passport.use(new GoogleStrategy(
  {
    clientID: config.google.clientId,
    clientSecret: config.google.clientSecret,
    callbackURL: `${config.server.backendUrl}/auth/google/callback`,
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      const { id, displayName, emails, photos } = profile;
      const email = emails[0].value;
      const avatar = photos[0]?.value;

      // Check if user exists
      let { data: user, error } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error checking user:', error);
        return done(error);
      }

      if (!user) {
        // Create new user
        const { data: newUser, error: createError } = await supabaseAdmin
          .from('users')
          .insert({
            email,
            name: displayName,
            avatar_url: avatar,
            is_active: true,
            last_login: new Date().toISOString(),
            login_count: 1,
          })
          .select()
          .single();

        if (createError) {
          console.error('Error creating user:', createError);
          return done(createError);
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

        user = newUser;
      } else {
        // Update existing user
        const { error: updateError } = await supabaseAdmin
          .from('users')
          .update({
            last_login: new Date().toISOString(),
            login_count: user.login_count + 1,
            avatar_url: avatar || user.avatar_url,
          })
          .eq('id', user.id);

        if (updateError) {
          console.error('Error updating user:', updateError);
          return done(updateError);
        }
      }

      return done(null, user);
    } catch (error) {
      console.error('Google strategy error:', error);
      return done(error);
    }
  }
));

// Serialize user for session
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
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
      .eq('id', id)
      .single();

    if (error || !user) {
      return done(null, false);
    }

    // Format user data to match frontend expectations
    const formattedUser = {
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

    done(null, formattedUser);
  } catch (error) {
    console.error('Deserialize user error:', error);
    done(error);
  }
});

export default passport;
