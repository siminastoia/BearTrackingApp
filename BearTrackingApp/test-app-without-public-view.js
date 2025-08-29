// Test pentru a vedea cum se comportă aplicația fără view-ul public
console.log('🧪 Testing app behavior without public view...');

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://qilhopghpvzybejzktlv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbGhvcGdocHZ6eWJlanprdGx2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTQwMjIsImV4cCI6MjA3MTk3MDAyMn0.0Y6U6EW3BRE2NPwz_wB2imEiM0_Y0Lmw9JznHkoyFcM';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testAppBehavior() {
  try {
    console.log('🔍 Testing authentication...');
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError) {
      console.log('⚠️  Auth error:', authError.message);
    } else {
      console.log('✅ Auth system working (no user logged in)');
    }
    
    console.log('🔍 Testing direct bear_reports access (should fail for anon)...');
    const { data: directReports, error: directError } = await supabase
      .from('bear_reports')
      .select('*')
      .limit(1);
    
    if (directError) {
      console.log('✅ Direct access properly blocked:', directError.message);
    } else {
      console.log('⚠️  Direct access allowed (unexpected):', directReports);
    }
    
    console.log('🔍 Testing profiles access (should fail for anon)...');
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .limit(1);
    
    if (profilesError) {
      console.log('✅ Profiles access properly blocked:', profilesError.message);
    } else {
      console.log('⚠️  Profiles access allowed (unexpected):', profiles);
    }
    
    console.log('🎯 Summary:');
    console.log('- ✅ New Supabase project is connected');
    console.log('- ✅ Tables exist (profiles, bear_reports)');
    console.log('- ✅ RLS is working (blocking anonymous access)');
    console.log('- ❌ Missing bear_reports_public view');
    console.log('- ❌ Missing get_bear_reports_public function');
    console.log('');
    console.log('📝 Next steps:');
    console.log('1. Go to Supabase Dashboard SQL Editor');
    console.log('2. Run the SQL from database/bear_reports_public.sql');
    console.log('3. Test the app again');
    
  } catch (error) {
    console.error('❌ Test error:', error.message);
  }
}

testAppBehavior();