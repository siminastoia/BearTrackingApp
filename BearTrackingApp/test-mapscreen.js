// Test pentru MapScreen - verifică dacă poate fi importat și folosit
console.log('🧪 Testing MapScreen component...');

// Test basic React Native Metro bundler compilation
const testUrl = 'http://localhost:8081/index.bundle?platform=ios&dev=true&minify=false&excludeSource=false';

fetch(testUrl)
  .then(response => {
    if (response.ok) {
      console.log('✅ Metro bundler is working correctly');
      console.log('✅ Bundle size:', response.headers.get('content-length'), 'bytes');
      return response.text();
    } else {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  })
  .then(bundle => {
    // Check for common error patterns in the bundle
    const errorPatterns = [
      'SyntaxError',
      'ReferenceError', 
      'TypeError',
      'Cannot resolve module',
      'Unable to resolve',
      'Module not found'
    ];
    
    let hasErrors = false;
    errorPatterns.forEach(pattern => {
      if (bundle.includes(pattern)) {
        console.log(`⚠️  Found potential error pattern: ${pattern}`);
        hasErrors = true;
      }
    });
    
    if (!hasErrors) {
      console.log('✅ No obvious error patterns found in bundle');
    }
    
    // Check if MapScreen related code is present
    const mapScreenPatterns = [
      'MapScreen',
      'react-native-maps',
      'expo-location',
      'supabase'
    ];
    
    mapScreenPatterns.forEach(pattern => {
      if (bundle.includes(pattern)) {
        console.log(`✅ Found ${pattern} in bundle`);
      } else {
        console.log(`⚠️  ${pattern} not found in bundle`);
      }
    });
    
    console.log('🎉 MapScreen bundle test completed');
  })
  .catch(error => {
    console.error('❌ Error testing MapScreen bundle:', error.message);
  });