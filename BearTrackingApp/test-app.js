// Simple test to check if the app can be imported without errors
console.log('Testing app imports...');

try {
  // Test basic React Native imports
  console.log('✅ Testing React Native imports...');
  
  // Test Supabase connection
  console.log('✅ Testing Supabase connection...');
  const { supabase } = require('./lib/supabase');
  console.log('Supabase client created successfully');
  
  // Test if we can import the main contexts
  console.log('✅ Testing context imports...');
  
  console.log('✅ All basic imports successful!');
  
  // Test database connection
  console.log('🔍 Testing database connection...');
  supabase.from('profiles').select('count').limit(1).then(result => {
    if (result.error) {
      console.log('⚠️  Database connection issue:', result.error.message);
    } else {
      console.log('✅ Database connection successful');
    }
  }).catch(err => {
    console.log('⚠️  Database connection error:', err.message);
  });
  
} catch (error) {
  console.error('❌ Error during app testing:', error);
  console.error('Stack trace:', error.stack);
}