import { createClient } from '@supabase/supabase-js';
import { config } from '../config.js';

// Supabase client for general operations
export const supabase = createClient(
  config.supabase.url,
  config.supabase.anonKey
);

// Supabase admin client for server-side operations
export const supabaseAdmin = createClient(
  config.supabase.url,
  config.supabase.serviceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

// Database schema setup
export const setupDatabase = async () => {
  try {
    console.log('🔧 Checking database connection...');
    
    // Test database connection by trying to query users table
    const { data, error } = await supabaseAdmin
      .from('users')
      .select('id')
      .limit(1);
    
    if (error) {
      console.log('⚠️  Database tables may need to be created manually');
      console.log('Please run the SQL commands from server/database/schema.sql in your Supabase SQL Editor');
    } else {
      console.log('✅ Database connection successful');
    }

    console.log('✅ Database setup completed');
  } catch (error) {
    console.error('❌ Database setup error:', error);
  }
};

export default supabase;
