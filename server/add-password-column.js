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

async function addPasswordColumn() {
  try {
    console.log('🔧 Adding password_hash column to users table...');
    
    // Check if password_hash column exists
    const { data: columns, error: columnError } = await supabase
      .rpc('get_table_columns', { table_name: 'users' });
    
    if (columnError) {
      console.log('📄 Adding password_hash column...');
      // Add the password_hash column
      const { error: alterError } = await supabase
        .rpc('exec_sql', { 
          sql: 'ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);' 
        });
      
      if (alterError) {
        console.error('❌ Error adding password_hash column:', alterError);
        console.log('Please run this SQL in your Supabase SQL Editor:');
        console.log('ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);');
      } else {
        console.log('✅ password_hash column added successfully');
      }
    } else {
      const hasPasswordHash = columns.some(col => col.column_name === 'password_hash');
      if (hasPasswordHash) {
        console.log('✅ password_hash column already exists');
      } else {
        console.log('📄 Adding password_hash column...');
        console.log('Please run this SQL in your Supabase SQL Editor:');
        console.log('ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);');
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
    console.log('Please run this SQL in your Supabase SQL Editor:');
    console.log('ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);');
  }
}

addPasswordColumn();
