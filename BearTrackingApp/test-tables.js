// Test pentru a vedea ce tabele există în noul proiect Supabase
console.log('🧪 Testing what tables exist in the new Supabase project...');

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://qilhopghpvzybejzktlv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbGhvcGdocHZ6eWJlanprdGx2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTQwMjIsImV4cCI6MjA3MTk3MDAyMn0.0Y6U6EW3BRE2NPwz_wB2imEiM0_Y0Lmw9JznHkoyFcM';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testTables() {
  try {
    console.log('🔍 Testing profiles table...');
    const { data: profilesTest, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .limit(1);
    
    if (profilesError) {
      console.log('⚠️  profiles table issue:', profilesError.message);
    } else {
      console.log('✅ profiles table accessible');
      console.log('📊 Sample data:', profilesTest);
    }
    
    console.log('🔍 Testing bear_reports table structure...');
    const { data: reportsTest, error: reportsError } = await supabase
      .from('bear_reports')
      .select('*')
      .limit(1);
    
    if (reportsError) {
      console.log('⚠️  bear_reports table issue:', reportsError.message);
    } else {
      console.log('✅ bear_reports table accessible');
      console.log('📊 Sample data:', reportsTest);
    }
    
  } catch (error) {
    console.error('❌ Database test error:', error.message);
  }
}

testTables();