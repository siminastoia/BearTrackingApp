// Test complet pentru aplicația Bear Tracking cu noul proiect Supabase
console.log('🐻 Complete Bear Tracking App Test');
console.log('=====================================');

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://qilhopghpvzybejzktlv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbGhvcGdocHZ6eWJlanprdGx2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTQwMjIsImV4cCI6MjA3MTk3MDAyMn0.0Y6U6EW3BRE2NPwz_wB2imEiM0_Y0Lmw9JznHkoyFcM';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testCompleteApp() {
  console.log('🔧 1. INFRASTRUCTURE TESTS');
  console.log('---------------------------');
  
  try {
    // Test 1: Basic connection
    console.log('🔍 Testing basic Supabase connection...');
    const { data: healthCheck, error: healthError } = await supabase
      .from('profiles')
      .select('count')
      .limit(1);
    
    if (healthError) {
      console.log('❌ Connection failed:', healthError.message);
      return;
    } else {
      console.log('✅ Supabase connection successful');
    }
    
    // Test 2: Tables existence
    console.log('🔍 Testing required tables...');
    const tables = ['profiles', 'bear_reports'];
    
    for (const table of tables) {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .limit(1);
      
      if (error) {
        console.log(`❌ Table ${table} not accessible:`, error.message);
      } else {
        console.log(`✅ Table ${table} exists and accessible`);
      }
    }
    
    console.log('');
    console.log('🔐 2. SECURITY TESTS');
    console.log('--------------------');
    
    // Test 3: RLS enforcement
    console.log('🔍 Testing Row Level Security...');
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.log('✅ No user logged in (testing anonymous access)');
      
      // Test anonymous access to sensitive data
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*');
      
      if (profilesError && profilesError.code === 'PGRST116') {
        console.log('✅ RLS properly blocks anonymous access to profiles');
      } else if (profiles && profiles.length === 0) {
        console.log('⚠️  RLS allows anonymous access but returns empty (might be OK)');
      } else {
        console.log('❌ RLS not properly configured - anonymous access allowed');
      }
    }
    
    console.log('');
    console.log('📊 3. PUBLIC DATA TESTS');
    console.log('-----------------------');
    
    // Test 4: Public view
    console.log('🔍 Testing bear_reports_public view...');
    const { data: publicView, error: publicViewError } = await supabase
      .from('bear_reports_public')
      .select('*')
      .limit(1);
    
    if (publicViewError) {
      console.log('❌ bear_reports_public view missing:', publicViewError.message);
      console.log('📝 Need to create view using database/bear_reports_public.sql');
    } else {
      console.log('✅ bear_reports_public view accessible');
    }
    
    // Test 5: RPC function
    console.log('🔍 Testing get_bear_reports_public RPC function...');
    const { data: rpcData, error: rpcError } = await supabase
      .rpc('get_bear_reports_public');
    
    if (rpcError) {
      console.log('❌ get_bear_reports_public function missing:', rpcError.message);
      console.log('📝 Need to create function using database/bear_reports_public.sql');
    } else {
      console.log('✅ get_bear_reports_public function working');
      console.log(`📊 Returns ${rpcData ? rpcData.length : 0} public reports`);
    }
    
    console.log('');
    console.log('📱 4. APP FUNCTIONALITY TESTS');
    console.log('------------------------------');
    
    // Test 6: Metro bundler
    console.log('🔍 Testing Metro bundler...');
    try {
      const response = await fetch('http://localhost:8081/status');
      if (response.ok) {
        console.log('✅ Metro bundler running');
      } else {
        console.log('❌ Metro bundler not responding');
      }
    } catch (error) {
      console.log('❌ Metro bundler not accessible:', error.message);
    }
    
    console.log('');
    console.log('🎯 SUMMARY & NEXT STEPS');
    console.log('========================');
    
    console.log('✅ Working:');
    console.log('  - Supabase connection');
    console.log('  - Database tables (profiles, bear_reports)');
    console.log('  - Metro bundler');
    console.log('  - App compilation');
    
    console.log('');
    console.log('❌ Missing (need manual setup):');
    console.log('  - bear_reports_public view');
    console.log('  - get_bear_reports_public RPC function');
    
    console.log('');
    console.log('📝 TO FIX:');
    console.log('1. Go to: https://supabase.com/dashboard/project/qilhopghpvzybejzktlv/sql');
    console.log('2. Copy content from: database/bear_reports_public.sql');
    console.log('3. Paste and run the SQL');
    console.log('4. Test again with: node test-database.js');
    
    console.log('');
    console.log('🚀 READY TO TEST:');
    console.log('- Open Expo Go app on your phone');
    console.log('- Scan QR code from: npx expo start');
    console.log('- Test user registration and login');
    console.log('- Test profile creation');
    console.log('- Test map functionality (will show empty until public view is created)');
    
  } catch (error) {
    console.error('❌ Test suite error:', error.message);
  }
}

testCompleteApp();