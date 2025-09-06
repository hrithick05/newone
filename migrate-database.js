import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

async function migrateDatabase() {
  try {
    console.log('🚀 Starting database migration...');
    
    // Test connection
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    if (error) {
      console.error('❌ Database connection failed:', error);
      return;
    }
    
    console.log('✅ Database connection successful');
    console.log('📋 Migration instructions:');
    console.log('');
    console.log('Please run the following SQL commands in your Supabase SQL Editor:');
    console.log('');
    console.log('-- Add password_hash column to users table');
    console.log('ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);');
    console.log('');
    console.log('-- Create indexes for better performance');
    console.log('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);');
    console.log('CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);');
    console.log('CREATE INDEX IF NOT EXISTS idx_users_active ON users(is_active);');
    console.log('');
    console.log('-- Create updated_at trigger function');
    console.log(`
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';
    `);
    console.log('');
    console.log('-- Create triggers for updated_at');
    console.log('CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users');
    console.log('    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();');
    console.log('');
    console.log('-- Enable RLS (Row Level Security)');
    console.log('ALTER TABLE users ENABLE ROW LEVEL SECURITY;');
    console.log('');
    console.log('-- Create RLS policies');
    console.log('CREATE POLICY "Users can view own profile" ON users');
    console.log('    FOR SELECT USING (auth.uid() = id);');
    console.log('');
    console.log('CREATE POLICY "Users can update own profile" ON users');
    console.log('    FOR UPDATE USING (auth.uid() = id);');
    console.log('');
    console.log('🎉 Migration instructions provided!');
    
  } catch (error) {
    console.error('❌ Migration error:', error);
  }
}

migrateDatabase();
