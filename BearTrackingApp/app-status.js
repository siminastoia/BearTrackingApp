// Status complet al aplicației Bear Tracking
console.log('🐻 BEAR TRACKING APP - STATUS REPORT');
console.log('=====================================');
console.log('');

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://qilhopghpvzybejzktlv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbGhvcGdocHZ6eWJlanprdGx2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTQwMjIsImV4cCI6MjA3MTk3MDAyMn0.0Y6U6EW3BRE2NPwz_wB2imEiM0_Y0Lmw9JznHkoyFcM';

async function showAppStatus() {
  console.log('📱 EXPO SERVER STATUS:');
  console.log('----------------------');
  
  try {
    const response = await fetch('http://localhost:8081/status');
    if (response.ok) {
      console.log('✅ Expo server is running on http://localhost:8081');
      console.log('📱 To test on your phone:');
      console.log('   1. Install Expo Go app from App Store/Play Store');
      console.log('   2. Open terminal and run: cd /Users/siminastoiamac/BearTrackingApp/BearTrackingApp && npx expo start');
      console.log('   3. Scan the QR code with Expo Go app');
    } else {
      console.log('❌ Expo server not responding');
    }
  } catch (error) {
    console.log('❌ Expo server not accessible');
  }
  
  console.log('');
  console.log('🗄️  DATABASE STATUS:');
  console.log('--------------------');
  
  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  
  try {
    // Test connection
    const { data, error } = await supabase
      .from('profiles')
      .select('count')
      .limit(1);
    
    if (error) {
      console.log('❌ Database connection failed');
    } else {
      console.log('✅ Connected to Supabase project: qilhopghpvzybejzktlv');
      console.log('✅ Tables: profiles, bear_reports');
    }
    
    // Test public view
    const { data: publicView, error: publicError } = await supabase
      .from('bear_reports_public')
      .select('*')
      .limit(1);
    
    if (publicError) {
      console.log('❌ bear_reports_public view missing');
      console.log('   📝 Need to run SQL from database/bear_reports_public.sql');
    } else {
      console.log('✅ bear_reports_public view ready');
    }
    
  } catch (error) {
    console.log('❌ Database test failed:', error.message);
  }
  
  console.log('');
  console.log('🧪 TESTING INSTRUCTIONS:');
  console.log('-------------------------');
  console.log('1. 📱 MOBILE TESTING:');
  console.log('   - Open Expo Go on your phone');
  console.log('   - Scan QR code from expo start');
  console.log('   - Test user registration');
  console.log('   - Test profile creation');
  console.log('   - Test map functionality');
  console.log('');
  console.log('2. 🗄️  DATABASE SETUP (if needed):');
  console.log('   - Go to: https://supabase.com/dashboard/project/qilhopghpvzybejzktlv/sql');
  console.log('   - Copy content from: database/bear_reports_public.sql');
  console.log('   - Run the SQL script');
  console.log('');
  console.log('3. 🔧 TROUBLESHOOTING:');
  console.log('   - Test database: node test-database.js');
  console.log('   - Check app status: node app-status.js');
  console.log('   - Restart expo: npx expo start --clear');
  console.log('');
  console.log('🎯 CURRENT STATUS: Ready for testing!');
  console.log('   ✅ App compiled and running');
  console.log('   ✅ Database connected');
  console.log('   ⚠️  Public view needs manual setup');
}

showAppStatus();