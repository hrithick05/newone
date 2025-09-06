import { supabaseAdmin } from '../config/supabase.js';

// Middleware to check if user is authenticated
export const requireAuth = async (req, res, next) => {
  try {
    console.log('requireAuth middleware - req.user:', req.user);
    
    if (!req.user) {
      console.log('No user in session');
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required',
      });
    }

    // User is already verified by deserializeUser, just check if active
    if (!req.user.isActive) {
      console.log('User is inactive');
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'User account is inactive',
      });
    }

    console.log('User authenticated successfully:', req.user.id);
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Authentication check failed',
    });
  }
};

// Middleware to check if user is admin (premium plan)
export const requireAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required',
      });
    }

    // Check if user has premium subscription
    const { data: subscription, error } = await supabaseAdmin
      .from('subscriptions')
      .select('plan, status')
      .eq('user_id', req.user.id)
      .eq('status', 'active')
      .single();

    if (error || !subscription || subscription.plan !== 'premium') {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Premium subscription required',
      });
    }

    next();
  } catch (error) {
    console.error('Admin middleware error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Authorization check failed',
    });
  }
};

// Middleware to check subscription status
export const checkSubscription = (requiredPlan = 'free') => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Authentication required',
        });
      }

      const { data: subscription, error } = await supabaseAdmin
        .from('subscriptions')
        .select('plan, status, end_date')
        .eq('user_id', req.user.id)
        .eq('status', 'active')
        .single();

      if (error || !subscription) {
        if (requiredPlan === 'free') {
          return next();
        }
        return res.status(403).json({
          error: 'Subscription Required',
          message: 'Active subscription required',
        });
      }

      // Check if subscription has expired
      if (subscription.end_date && new Date(subscription.end_date) < new Date()) {
        return res.status(403).json({
          error: 'Subscription Expired',
          message: 'Your subscription has expired',
        });
      }

      // Check plan level
      const planLevels = { free: 0, basic: 1, standard: 2, premium: 3 };
      const userLevel = planLevels[subscription.plan] || 0;
      const requiredLevel = planLevels[requiredPlan] || 0;

      if (userLevel < requiredLevel) {
        return res.status(403).json({
          error: 'Insufficient Plan',
          message: `${requiredPlan} plan or higher required`,
        });
      }

      next();
    } catch (error) {
      console.error('Subscription middleware error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Subscription check failed',
      });
    }
  };
};

export default { requireAuth, requireAdmin, checkSubscription };
