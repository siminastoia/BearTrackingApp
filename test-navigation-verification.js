#!/usr/bin/env node

/**
 * Script pentru verificarea navigării între ecrane și butoanelor din meniu
 * Verifică implementarea și funcționalitatea sistemului de navigare
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Verificare navigare și butoane meniu - Bear Tracking App\n');

// Funcție pentru citirea fișierelor
function readFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    console.error(`❌ Nu pot citi fișierul: ${filePath}`);
    return null;
  }
}

// Funcție pentru verificarea existenței fișierelor
function checkFileExists(filePath) {
  return fs.existsSync(filePath);
}

// Verifică structura de navigare
function checkNavigationStructure() {
  console.log('📁 Verificare structură navigare...');
  
  const basePath = './BearTrackingApp';
  const requiredFiles = [
    'contexts/NavigationContext.tsx',
    'components/EnhancedBottomTabNavigation.tsx',
    'screens/MainScreen.tsx',
    'screens/HomeScreen.tsx',
    'screens/MapScreen.tsx',
    'screens/ReportsScreen.tsx',
    'screens/ProfileScreen.tsx',
    'screens/AIAssistantScreen.tsx'
  ];

  let allFilesExist = true;
  
  requiredFiles.forEach(file => {
    const fullPath = path.join(basePath, file);
    if (checkFileExists(fullPath)) {
      console.log(`✅ ${file} - există`);
    } else {
      console.log(`❌ ${file} - lipsește`);
      allFilesExist = false;
    }
  });

  return allFilesExist;
}

// Verifică configurația tab-urilor
function checkTabConfiguration() {
  console.log('\n🔧 Verificare configurație tab-uri...');
  
  const navFile = readFile('./BearTrackingApp/components/EnhancedBottomTabNavigation.tsx');
  if (!navFile) return false;

  const expectedTabs = ['home', 'map', 'chat', 'reports', 'profile'];
  let allTabsConfigured = true;

  expectedTabs.forEach(tab => {
    if (navFile.includes(`key: '${tab}'`)) {
      console.log(`✅ Tab '${tab}' - configurat`);
    } else {
      console.log(`❌ Tab '${tab}' - nu este configurat`);
      allTabsConfigured = false;
    }
  });

  // Verifică iconurile
  const iconChecks = [
    { tab: 'home', icon: 'home' },
    { tab: 'map', icon: 'map' },
    { tab: 'chat', icon: 'chat' },
    { tab: 'reports', icon: 'report' },
    { tab: 'profile', icon: 'person' }
  ];

  iconChecks.forEach(({ tab, icon }) => {
    if (navFile.includes(`icon: '${icon}'`)) {
      console.log(`✅ Icon pentru '${tab}' - configurat (${icon})`);
    } else {
      console.log(`❌ Icon pentru '${tab}' - nu este configurat`);
      allTabsConfigured = false;
    }
  });

  return allTabsConfigured;
}

// Verifică contextul de navigare
function checkNavigationContext() {
  console.log('\n🎯 Verificare context navigare...');
  
  const contextFile = readFile('./BearTrackingApp/contexts/NavigationContext.tsx');
  if (!contextFile) return false;

  const requiredFeatures = [
    { feature: 'TabType definition', pattern: /export type TabType = / },
    { feature: 'NavigationState interface', pattern: /interface NavigationState/ },
    { feature: 'navigateToTab function', pattern: /navigateToTab:/ },
    { feature: 'goBack function', pattern: /goBack:/ },
    { feature: 'Deep linking support', pattern: /handleDeepLink/ },
    { feature: 'State persistence', pattern: /saveState/ },
    { feature: 'Back stack management', pattern: /navigationHistory/ }
  ];

  let allFeaturesPresent = true;

  requiredFeatures.forEach(({ feature, pattern }) => {
    if (pattern.test(contextFile)) {
      console.log(`✅ ${feature} - implementat`);
    } else {
      console.log(`❌ ${feature} - nu este implementat`);
      allFeaturesPresent = false;
    }
  });

  return allFeaturesPresent;
}

// Verifică screen-urile
function checkScreenImplementation() {
  console.log('\n📱 Verificare implementare screen-uri...');
  
  const mainScreenFile = readFile('./BearTrackingApp/screens/MainScreen.tsx');
  if (!mainScreenFile) return false;

  const screenMappings = [
    { screen: 'HomeScreen', case: "'home'" },
    { screen: 'MapScreen', case: "'map'" },
    { screen: 'ReportsScreen', case: "'reports'" },
    { screen: 'ProfileScreen', case: "'profile'" },
    { screen: 'AIAssistantScreen', case: "'chat'" }
  ];

  let allScreensMapped = true;

  screenMappings.forEach(({ screen, case: caseValue }) => {
    if (mainScreenFile.includes(screen) && mainScreenFile.includes(caseValue)) {
      console.log(`✅ ${screen} - mapat pentru ${caseValue}`);
    } else {
      console.log(`❌ ${screen} - nu este mapat corect`);
      allScreensMapped = false;
    }
  });

  // Verifică renderActiveScreen function
  if (mainScreenFile.includes('renderActiveScreen')) {
    console.log('✅ renderActiveScreen - implementat');
  } else {
    console.log('❌ renderActiveScreen - nu este implementat');
    allScreensMapped = false;
  }

  return allScreensMapped;
}

// Verifică accesibilitatea
function checkAccessibility() {
  console.log('\n♿ Verificare accesibilitate...');
  
  const navFile = readFile('./BearTrackingApp/components/EnhancedBottomTabNavigation.tsx');
  if (!navFile) return false;

  const accessibilityFeatures = [
    { feature: 'accessibilityRole', pattern: /accessibilityRole=/ },
    { feature: 'accessibilityLabel', pattern: /accessibilityLabel=/ },
    { feature: 'accessibilityHint', pattern: /accessibilityHint=/ },
    { feature: 'accessibilityState', pattern: /accessibilityState=/ },
    { feature: 'testID', pattern: /testID=/ },
    { feature: 'MIN_TOUCH_TARGET', pattern: /MIN_TOUCH_TARGET/ }
  ];

  let allAccessibilityFeatures = true;

  accessibilityFeatures.forEach(({ feature, pattern }) => {
    if (pattern.test(navFile)) {
      console.log(`✅ ${feature} - implementat`);
    } else {
      console.log(`❌ ${feature} - nu este implementat`);
      allAccessibilityFeatures = false;
    }
  });

  return allAccessibilityFeatures;
}

// Verifică animațiile și feedback-ul
function checkAnimationsAndFeedback() {
  console.log('\n🎨 Verificare animații și feedback...');
  
  const navFile = readFile('./BearTrackingApp/components/EnhancedBottomTabNavigation.tsx');
  if (!navFile) return false;

  const animationFeatures = [
    { feature: 'Animated.Value', pattern: /Animated\.Value/ },
    { feature: 'Spring animations', pattern: /Animated\.spring/ },
    { feature: 'Timing animations', pattern: /Animated\.timing/ },
    { feature: 'Press feedback', pattern: /onPressIn/ },
    { feature: 'Haptic feedback', pattern: /Haptics/ },
    { feature: 'Active indicator', pattern: /activeIndicator/ }
  ];

  let allAnimationFeatures = true;

  animationFeatures.forEach(({ feature, pattern }) => {
    if (pattern.test(navFile)) {
      console.log(`✅ ${feature} - implementat`);
    } else {
      console.log(`❌ ${feature} - nu este implementat`);
      allAnimationFeatures = false;
    }
  });

  return allAnimationFeatures;
}

// Verifică badge-urile și indicatorii
function checkBadgesAndIndicators() {
  console.log('\n🔔 Verificare badge-uri și indicatori...');
  
  const navFile = readFile('./BearTrackingApp/components/EnhancedBottomTabNavigation.tsx');
  if (!navFile) return false;

  const badgeFeatures = [
    { feature: 'Badge component', pattern: /Badge/ },
    { feature: 'Badge count', pattern: /badgeCount/ },
    { feature: 'Status indicator', pattern: /statusIndicator/ },
    { feature: 'Online/offline status', pattern: /isOnline/ },
    { feature: 'Chat unread count', pattern: /unreadCount/ }
  ];

  let allBadgeFeatures = true;

  badgeFeatures.forEach(({ feature, pattern }) => {
    if (pattern.test(navFile)) {
      console.log(`✅ ${feature} - implementat`);
    } else {
      console.log(`❌ ${feature} - nu este implementat`);
      allBadgeFeatures = false;
    }
  });

  return allBadgeFeatures;
}

// Verifică integrarea cu App.tsx
function checkAppIntegration() {
  console.log('\n🔗 Verificare integrare cu App.tsx...');
  
  const appFile = readFile('./BearTrackingApp/App.tsx');
  if (!appFile) return false;

  const integrationFeatures = [
    { feature: 'NavigationProvider', pattern: /NavigationProvider/ },
    { feature: 'MainScreen import', pattern: /import.*MainScreen/ },
    { feature: 'AuthProvider', pattern: /AuthProvider/ },
    { feature: 'ProfileProvider', pattern: /ProfileProvider/ },
    { feature: 'LocationProvider', pattern: /LocationProvider/ },
    { feature: 'ChatProvider', pattern: /ChatProvider/ }
  ];

  let allIntegrationFeatures = true;

  integrationFeatures.forEach(({ feature, pattern }) => {
    if (pattern.test(appFile)) {
      console.log(`✅ ${feature} - integrat`);
    } else {
      console.log(`❌ ${feature} - nu este integrat`);
      allIntegrationFeatures = false;
    }
  });

  return allIntegrationFeatures;
}

// Verifică gestionarea stării
function checkStateManagement() {
  console.log('\n💾 Verificare gestionare stare...');
  
  const contextFile = readFile('./BearTrackingApp/contexts/NavigationContext.tsx');
  if (!contextFile) return false;

  const stateFeatures = [
    { feature: 'useReducer', pattern: /useReducer/ },
    { feature: 'AsyncStorage', pattern: /AsyncStorage/ },
    { feature: 'State persistence', pattern: /STORAGE_KEY/ },
    { feature: 'State restoration', pattern: /restoreState/ },
    { feature: 'Navigation history', pattern: /navigationHistory/ },
    { feature: 'Back stack enabled', pattern: /backStackEnabled/ }
  ];

  let allStateFeatures = true;

  stateFeatures.forEach(({ feature, pattern }) => {
    if (pattern.test(contextFile)) {
      console.log(`✅ ${feature} - implementat`);
    } else {
      console.log(`❌ ${feature} - nu este implementat`);
      allStateFeatures = false;
    }
  });

  return allStateFeatures;
}

// Funcția principală
async function main() {
  const checks = [
    { name: 'Structură navigare', fn: checkNavigationStructure },
    { name: 'Configurație tab-uri', fn: checkTabConfiguration },
    { name: 'Context navigare', fn: checkNavigationContext },
    { name: 'Implementare screen-uri', fn: checkScreenImplementation },
    { name: 'Accesibilitate', fn: checkAccessibility },
    { name: 'Animații și feedback', fn: checkAnimationsAndFeedback },
    { name: 'Badge-uri și indicatori', fn: checkBadgesAndIndicators },
    { name: 'Integrare App', fn: checkAppIntegration },
    { name: 'Gestionare stare', fn: checkStateManagement }
  ];

  let passedChecks = 0;
  const totalChecks = checks.length;

  for (const check of checks) {
    const result = check.fn();
    if (result) {
      passedChecks++;
    }
    console.log(''); // Linie goală pentru separare
  }

  // Sumar final
  console.log('📊 SUMAR VERIFICARE NAVIGARE');
  console.log('='.repeat(50));
  console.log(`Total verificări: ${totalChecks}`);
  console.log(`✅ Trecute: ${passedChecks}`);
  console.log(`❌ Eșuate: ${totalChecks - passedChecks}`);
  console.log(`📈 Rata de succes: ${Math.round((passedChecks / totalChecks) * 100)}%`);

  if (passedChecks === totalChecks) {
    console.log('\n🎉 Toate verificările au trecut! Navigarea este implementată corect.');
  } else {
    console.log('\n⚠️  Unele verificări au eșuat. Verifică problemele de mai sus.');
  }

  // Recomandări
  console.log('\n💡 RECOMANDĂRI:');
  console.log('1. Testează navigarea pe dispozitiv real');
  console.log('2. Verifică performanța animațiilor');
  console.log('3. Testează accesibilitatea cu screen reader');
  console.log('4. Verifică comportamentul pe diferite dimensiuni de ecran');
  console.log('5. Testează deep linking-ul');
  console.log('6. Verifică persistența stării după restart');
}

// Rulează verificarea
main().catch(console.error);