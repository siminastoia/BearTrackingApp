// Test pentru conexiunea la baza de date și funcția get_bear_reports_public
console.log('🧪 Testing database connection and functions...');

const { createClient } = require('@supabase/supabase-js');

//const supabaseUrl = 'https://zkpkepawqolmetilgllo.supabase.co';
//const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InprcGtlcGF3cW9sbWV0aWxnbGxvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI2NjMzMDIsImV4cCI6MjA2ODIzOTMwMn0.4OvziuEo1BdSLDT_WzhQGe6SaxDsNuG55-aWjZPNcRQ';

const supabaseUrl = 'https://qilhopghpvzybejzktlv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbGhvcGdocHZ6eWJlanprdGx2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTQwMjIsImV4cCI6MjA3MTk3MDAyMn0.0Y6U6EW3BRE2NPwz_wB2imEiM0_Y0Lmw9JznHkoyFcM';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testDatabase() {
  try {
    console.log('🔍 Testing basic connection...');
    
    // Test basic connection
    const { data: connectionTest, error: connectionError } = await supabase
      .from('profiles')
      .select('count')
      .limit(1);
    
    if (connectionError) {
      console.log('⚠️  Basic connection issue:', connectionError.message);
    } else {
      console.log('✅ Basic database connection successful');
    }
    
    // Test if bear_reports table exists
    console.log('🔍 Testing bear_reports table...');
    const { data: reportsTest, error: reportsError } = await supabase
      .from('bear_reports')
      .select('count')
      .limit(1);
    
    if (reportsError) {
      console.log('⚠️  bear_reports table issue:', reportsError.message);
    } else {
      console.log('✅ bear_reports table accessible');
    }
    
    // Test if bear_reports_public view exists
    console.log('🔍 Testing bear_reports_public view...');
    const { data: publicViewTest, error: publicViewError } = await supabase
      .from('bear_reports_public')
      .select('*')
      .limit(1);
    
    if (publicViewError) {
      console.log('⚠️  bear_reports_public view issue:', publicViewError.message);
      console.log('📝 This view needs to be created using the SQL in database/bear_reports_public.sql');
    } else {
      console.log('✅ bear_reports_public view accessible');
      console.log('📊 Sample data:', publicViewTest);
    }
    
    // Test the RPC function
    console.log('🔍 Testing get_bear_reports_public RPC function...');
    const { data: rpcTest, error: rpcError } = await supabase
      .rpc('get_bear_reports_public');
    
    if (rpcError) {
      console.log('⚠️  get_bear_reports_public RPC function issue:', rpcError.message);
      console.log('📝 This function needs to be created using the SQL in database/bear_reports_public.sql');
    } else {
      console.log('✅ get_bear_reports_public RPC function working');
      console.log('📊 Returned', rpcTest ? rpcTest.length : 0, 'reports');
    }
    
  } catch (error) {
    console.error('❌ Database test error:', error.message);
  }
}

testDatabase();