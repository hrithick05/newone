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

async function setupDatabaseFunctions() {
  try {
    console.log('🔧 Setting up database functions and columns...');
    
    // Add password_hash column
    console.log('📄 Adding password_hash column...');
    const { error: alterError } = await supabase
      .rpc('exec', { 
        sql: 'ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);' 
      });
    
    if (alterError) {
      console.log('⚠️  Could not add password_hash column via RPC, but table may already have it');
    } else {
      console.log('✅ password_hash column added');
    }
    
    // Create indexes
    console.log('📄 Creating indexes...');
    const indexes = [
      'CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);',
      'CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);',
      'CREATE INDEX IF NOT EXISTS idx_users_active ON users(is_active);'
    ];
    
    for (const indexSql of indexes) {
      const { error: indexError } = await supabase.rpc('exec', { sql: indexSql });
      if (indexError) {
        console.log(`⚠️  Could not create index: ${indexError.message}`);
      }
    }
    
    // Create trigger function
    console.log('📄 Creating trigger function...');
    const triggerFunction = `
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
          NEW.updated_at = NOW();
          RETURN NEW;
      END;
      $$ language 'plpgsql';
    `;
    
    const { error: functionError } = await supabase.rpc('exec', { sql: triggerFunction });
    if (functionError) {
      console.log(`⚠️  Could not create trigger function: ${functionError.message}`);
    } else {
      console.log('✅ Trigger function created');
    }
    
    // Create trigger
    console.log('📄 Creating trigger...');
    const triggerSql = `
      CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    `;
    
    const { error: triggerError } = await supabase.rpc('exec', { sql: triggerSql });
    if (triggerError) {
      console.log(`⚠️  Could not create trigger: ${triggerError.message}`);
    } else {
      console.log('✅ Trigger created');
    }
    
    // Enable RLS
    console.log('📄 Enabling RLS...');
    const { error: rlsError } = await supabase.rpc('exec', { 
      sql: 'ALTER TABLE users ENABLE ROW LEVEL SECURITY;' 
    });
    if (rlsError) {
      console.log(`⚠️  Could not enable RLS: ${rlsError.message}`);
    } else {
      console.log('✅ RLS enabled');
    }
    
    // Create RLS policies
    console.log('📄 Creating RLS policies...');
    const policies = [
      `CREATE POLICY "Users can view own profile" ON users
       FOR SELECT USING (auth.uid() = id);`,
      `CREATE POLICY "Users can update own profile" ON users
       FOR UPDATE USING (auth.uid() = id);`
    ];
    
    for (const policySql of policies) {
      const { error: policyError } = await supabase.rpc('exec', { sql: policySql });
      if (policyError) {
        console.log(`⚠️  Could not create policy: ${policyError.message}`);
      }
    }
    
    console.log('🎉 Database setup completed!');
    console.log('');
    console.log('📋 Manual steps if needed:');
    console.log('If any steps failed, run these SQL commands in your Supabase SQL Editor:');
    console.log('');
    console.log('-- Add password_hash column');
    console.log('ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);');
    console.log('');
    console.log('-- Create indexes');
    console.log('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);');
    console.log('CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);');
    console.log('CREATE INDEX IF NOT EXISTS idx_users_active ON users(is_active);');
    console.log('');
    console.log('-- Create trigger function');
    console.log(triggerFunction);
    console.log('');
    console.log('-- Create trigger');
    console.log(triggerSql);
    console.log('');
    console.log('-- Enable RLS');
    console.log('ALTER TABLE users ENABLE ROW LEVEL SECURITY;');
    console.log('');
    console.log('-- Create policies');
    policies.forEach(policy => console.log(policy));
    
  } catch (error) {
    console.error('❌ Error setting up database:', error);
  }
}

setupDatabaseFunctions();
