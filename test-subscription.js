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

async function createTestSubscription() {
  try {
    console.log('🧪 Creating test subscription...');
    
    // First, let's see what users exist
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, email, name')
      .limit(5);
    
    if (usersError) {
      console.error('Error fetching users:', usersError);
      return;
    }
    
    console.log('📋 Available users:');
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email} (${user.name}) - ID: ${user.id}`);
    });
    
    if (users.length === 0) {
      console.log('❌ No users found. Please register a user first.');
      return;
    }
    
    // Use the first user for testing
    const testUser = users[0];
    console.log(`\n🎯 Creating premium subscription for: ${testUser.email}`);
    
    // Check if user already has a subscription
    const { data: existingSub, error: subError } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', testUser.id)
      .single();
    
    if (existingSub) {
      console.log('📝 User already has a subscription. Updating to premium...');
      
      // Update existing subscription to premium
      const { error: updateError } = await supabase
        .from('subscriptions')
        .update({
          plan: 'premium',
          status: 'active',
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
        })
        .eq('user_id', testUser.id);
      
      if (updateError) {
        console.error('❌ Error updating subscription:', updateError);
        return;
      }
      
      console.log('✅ Subscription updated to premium!');
    } else {
      console.log('📝 Creating new premium subscription...');
      
      // Create new premium subscription
      const { error: createError } = await supabase
        .from('subscriptions')
        .insert({
          user_id: testUser.id,
          plan: 'premium',
          status: 'active',
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
        });
      
      if (createError) {
        console.error('❌ Error creating subscription:', createError);
        return;
      }
      
      console.log('✅ Premium subscription created!');
    }
    
    // Verify the subscription
    const { data: subscription, error: verifyError } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', testUser.id)
      .single();
    
    if (verifyError) {
      console.error('❌ Error verifying subscription:', verifyError);
      return;
    }
    
    console.log('\n🎉 Test subscription created successfully!');
    console.log('📊 Subscription details:');
    console.log(`   User: ${testUser.email}`);
    console.log(`   Plan: ${subscription.plan}`);
    console.log(`   Status: ${subscription.status}`);
    console.log(`   Start Date: ${subscription.start_date}`);
    console.log(`   End Date: ${subscription.end_date}`);
    
    console.log('\n🔗 Test the subscription endpoints:');
    console.log('   GET /api/users/subscription - Check subscription status');
    console.log('   GET /api/users/premium-features - Access premium features');
    console.log('   POST /auth/login - Login with the test user');
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

createTestSubscription();
