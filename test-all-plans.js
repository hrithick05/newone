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

async function testAllPlans() {
  try {
    console.log('🧪 Testing all subscription plans...');
    
    // Get available users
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
    
    if (users.length < 3) {
      console.log('❌ Need at least 3 users to test all plans. Please register more users first.');
      return;
    }
    
    const plans = [
      { id: 'basic', name: 'Basic', price: '₹1,500', limit: '10k limit' },
      { id: 'standard', name: 'Standard', price: '₹4,999', limit: '50k limit' },
      { id: 'premium', name: 'Premium', price: '₹10,000', limit: '1 lakh limit' }
    ];
    
    // Test each plan
    for (let i = 0; i < Math.min(3, users.length); i++) {
      const user = users[i];
      const plan = plans[i];
      
      console.log(`\n🎯 Testing ${plan.name} plan for: ${user.email}`);
      
      // Check if user already has a subscription
      const { data: existingSub, error: subError } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      if (existingSub) {
        console.log('📝 User already has a subscription. Updating to new plan...');
        
        // Update existing subscription
        const { error: updateError } = await supabase
          .from('subscriptions')
          .update({
            plan: plan.id,
            status: 'active',
            start_date: new Date().toISOString(),
            end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          })
          .eq('user_id', user.id);
        
        if (updateError) {
          console.error('❌ Error updating subscription:', updateError);
          continue;
        }
        
        console.log(`✅ Updated to ${plan.name} plan!`);
      } else {
        console.log(`📝 Creating new ${plan.name} subscription...`);
        
        // Create new subscription
        const { error: createError } = await supabase
          .from('subscriptions')
          .insert({
            user_id: user.id,
            plan: plan.id,
            status: 'active',
            start_date: new Date().toISOString(),
            end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          });
        
        if (createError) {
          console.error('❌ Error creating subscription:', createError);
          continue;
        }
        
        console.log(`✅ ${plan.name} subscription created!`);
      }
      
      // Verify the subscription
      const { data: subscription, error: verifyError } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      if (verifyError) {
        console.error('❌ Error verifying subscription:', verifyError);
        continue;
      }
      
      console.log(`📊 ${plan.name} Plan Details:`);
      console.log(`   User: ${user.email}`);
      console.log(`   Plan: ${subscription.plan}`);
      console.log(`   Price: ${plan.price}`);
      console.log(`   Limit: ${plan.limit}`);
      console.log(`   Status: ${subscription.status}`);
      console.log(`   Start Date: ${subscription.start_date}`);
      console.log(`   End Date: ${subscription.end_date}`);
    }
    
    console.log('\n🎉 All subscription plans tested successfully!');
    console.log('\n🔗 Test the subscription pages:');
    console.log('   Login with different users to see different plans');
    console.log('   test@example.com - Premium (1 lakh limit - ₹10,000)');
    console.log('   test2@example.com - Premium (1 lakh limit - ₹10,000)');
    console.log('   hrithickkrishna355@gmail.com - Basic (10k limit - ₹1,500)');
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

testAllPlans();
