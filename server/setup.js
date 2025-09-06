import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase configuration. Please check your .env file.');
  console.log('Required variables:');
  console.log('- SUPABASE_URL');
  console.log('- SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function setupDatabase() {
  try {
    console.log('🚀 Setting up NEU Glow Bills database...');
    
    // Create tables directly using Supabase client
    console.log('📄 Creating database tables...');
    
    // Create users table
    const { error: usersError } = await supabase.rpc('exec', {
      sql: `
        CREATE TABLE IF NOT EXISTS users (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          email VARCHAR(255) UNIQUE NOT NULL,
          username VARCHAR(50) UNIQUE,
          name VARCHAR(255) NOT NULL,
          avatar_url TEXT,
          is_active BOOLEAN DEFAULT true,
          last_login TIMESTAMP WITH TIME ZONE,
          login_count INTEGER DEFAULT 0,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `
    });
    
    if (usersError) {
      console.log('⚠️  Users table might already exist:', usersError.message);
    } else {
      console.log('✅ Users table created');
    }
    
    // Create profiles table
    const { error: profilesError } = await supabase.rpc('exec', {
      sql: `
        CREATE TABLE IF NOT EXISTS profiles (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          phone VARCHAR(20),
          address TEXT,
          preferences JSONB DEFAULT '{}',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `
    });
    
    if (profilesError) {
      console.log('⚠️  Profiles table might already exist:', profilesError.message);
    } else {
      console.log('✅ Profiles table created');
    }
    
    // Create subscriptions table
    const { error: subscriptionsError } = await supabase.rpc('exec', {
      sql: `
        CREATE TABLE IF NOT EXISTS subscriptions (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          plan VARCHAR(50) DEFAULT 'free',
          status VARCHAR(20) DEFAULT 'inactive',
          start_date TIMESTAMP WITH TIME ZONE,
          end_date TIMESTAMP WITH TIME ZONE,
          billing_cycle VARCHAR(20) DEFAULT 'monthly',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `
    });
    
    if (subscriptionsError) {
      console.log('⚠️  Subscriptions table might already exist:', subscriptionsError.message);
    } else {
      console.log('✅ Subscriptions table created');
    }
    
    // Create bills table
    const { error: billsError } = await supabase.rpc('exec', {
      sql: `
        CREATE TABLE IF NOT EXISTS bills (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          merchant_name VARCHAR(255) NOT NULL,
          amount DECIMAL(10,2) NOT NULL,
          currency VARCHAR(3) DEFAULT 'INR',
          category VARCHAR(50),
          bill_date DATE NOT NULL,
          items_count INTEGER DEFAULT 1,
          image_url TEXT,
          ocr_data JSONB,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `
    });
    
    if (billsError) {
      console.log('⚠️  Bills table might already exist:', billsError.message);
    } else {
      console.log('✅ Bills table created');
    }
    
    console.log('✅ Database schema created successfully');
    
    // Create demo data
    await createDemoData();
    
    console.log('🎉 Database setup completed successfully!');
    return true;
    
  } catch (error) {
    console.error('❌ Database setup failed:', error);
    return false;
  }
}

async function createDemoData() {
  try {
    console.log('📊 Creating demo data...');
    
    // Create demo user
    const { data: demoUser, error: userError } = await supabase
      .from('users')
      .insert({
        email: 'demo@neuglowbills.com',
        username: 'demo_user',
        name: 'Demo User',
        is_active: true,
        last_login: new Date().toISOString(),
        login_count: 1,
      })
      .select()
      .single();
    
    if (userError) {
      console.log('⚠️  Demo user might already exist:', userError.message);
    } else {
      console.log('✅ Demo user created');
      
      // Create demo subscription
      await supabase
        .from('subscriptions')
        .insert({
          user_id: demoUser.id,
          plan: 'premium',
          status: 'active',
          start_date: new Date().toISOString(),
        });
      
      // Create demo profile
      await supabase
        .from('profiles')
        .insert({
          user_id: demoUser.id,
          preferences: {
            theme: 'dark',
            notifications: true,
            currency: 'INR'
          }
        });
      
      // Create demo bills
      const demoBills = [
        {
          user_id: demoUser.id,
          merchant_name: 'Big Bazaar',
          amount: 2450.00,
          currency: 'INR',
          category: 'groceries',
          bill_date: '2024-01-15',
          items_count: 12,
        },
        {
          user_id: demoUser.id,
          merchant_name: 'Croma Electronics',
          amount: 15999.00,
          currency: 'INR',
          category: 'electronics',
          bill_date: '2024-01-12',
          items_count: 1,
        },
        {
          user_id: demoUser.id,
          merchant_name: 'Zara',
          amount: 3299.00,
          currency: 'INR',
          category: 'clothing',
          bill_date: '2024-01-10',
          items_count: 2,
        },
        {
          user_id: demoUser.id,
          merchant_name: 'McDonald\'s',
          amount: 599.00,
          currency: 'INR',
          category: 'restaurants',
          bill_date: '2024-01-08',
          items_count: 3,
        },
        {
          user_id: demoUser.id,
          merchant_name: 'Amazon',
          amount: 1250.00,
          currency: 'INR',
          category: 'online',
          bill_date: '2024-01-05',
          items_count: 5,
        }
      ];
      
      await supabase
        .from('bills')
        .insert(demoBills);
      
      console.log('✅ Demo data created successfully');
    }
    
  } catch (error) {
    console.error('❌ Demo data creation failed:', error);
  }
}

async function checkConnection() {
  try {
    console.log('🔍 Checking Supabase connection...');
    
    const { data, error } = await supabase
      .from('users')
      .select('count')
      .limit(1);
    
    if (error) {
      console.error('❌ Connection failed:', error.message);
      return false;
    }
    
    console.log('✅ Supabase connection successful');
    return true;
    
  } catch (error) {
    console.error('❌ Connection check failed:', error);
    return false;
  }
}

async function main() {
  console.log('🎯 NEU Glow Bills - Backend Setup');
  console.log('=====================================\n');
  
  // Check connection
  const connected = await checkConnection();
  if (!connected) {
    process.exit(1);
  }
  
  // Setup database
  const success = await setupDatabase();
  if (!success) {
    process.exit(1);
  }
  
  console.log('\n🎉 Setup completed successfully!');
  console.log('\n📋 Next steps:');
  console.log('1. Start the server: npm run dev');
  console.log('2. Test the API: curl http://localhost:8000/health');
  console.log('3. Demo login: demo@neuglowbills.com / demo123');
  console.log('\n🔗 API Documentation: http://localhost:8000/health');
}

main().catch(console.error);
