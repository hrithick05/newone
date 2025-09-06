import { createClient } from '@supabase/supabase-js';
import { config } from './config.js';

const supabase = createClient(
  config.supabase.url,
  config.supabase.serviceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

async function testDirectSubscription() {
  try {
    console.log('🧪 Testing subscription data directly...');
    
    // Get user
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, email, name')
      .eq('email', 'test2@example.com')
      .single();
    
    if (userError) {
      console.error('Error fetching user:', userError);
      return;
    }
    
    console.log('👤 User found:', user.email, user.name, user.id);
    
    // Get subscription
    const { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .single();
    
    if (subError) {
      console.error('Error fetching subscription:', subError);
      return;
    }
    
    console.log('📊 Subscription found:');
    console.log('   Plan:', subscription.plan);
    console.log('   Status:', subscription.status);
    console.log('   Start Date:', subscription.start_date);
    console.log('   End Date:', subscription.end_date);
    
    // Test the subscription response format
    const subscriptionData = subscription || {
      plan: 'free',
      status: 'inactive',
      start_date: null,
      end_date: null
    };

    const response = {
      subscription: subscriptionData,
      isActive: subscriptionData.status === 'active',
      isPremium: subscriptionData.plan === 'premium',
      isExpired: subscriptionData.end_date && new Date(subscriptionData.end_date) < new Date()
    };
    
    console.log('📋 Formatted response:');
    console.log(JSON.stringify(response, null, 2));
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

testDirectSubscription();
