// Test pentru simularea problemelor runtime cu ReportsScreen
const fs = require('fs');
const path = require('path');

console.log('🔍 Simulare probleme runtime ReportsScreen...\n');

// 1. Verifică dacă toate funcțiile necesare sunt definite în ReportsScreen
const reportsScreenPath = path.join(__dirname, 'screens', 'ReportsScreen.tsx');
const content = fs.readFileSync(reportsScreenPath, 'utf8');

console.log('📋 Verificare funcții definite în ReportsScreen:');
const requiredFunctions = [
  'loadReports',
  'applyFilters', 
  'handleDateFilterChange',
  'handleRefresh',
  'handleDeleteReport',
  'formatDate',
  'formatCoordinates',
  'getBehaviorColor',
  'getBehaviorIcon',
  'renderUserReportCard',
  'renderUserReportListItem',
  'renderAllReportCard',
  'renderAllReportListItem',
  'renderUserReportsTab',
  'renderAllReportsTab'
];

requiredFunctions.forEach(func => {
  if (content.includes(`const ${func} =`) || content.includes(`function ${func}`)) {
    console.log(`✅ ${func} - definită`);
  } else {
    console.log(`❌ ${func} - nu este definită`);
  }
});

// 2. Verifică dacă toate variabilele de state sunt inițializate
console.log('\n📋 Verificare state variables:');
const stateVars = [
  'activeTab',
  'refreshing', 
  'selectedDateFilter',
  'filteredUserReports',
  'filteredAllReports',
  'searchQuery',
  'viewMode'
];

stateVars.forEach(stateVar => {
  if (content.includes(`const [${stateVar},`)) {
    console.log(`✅ ${stateVar} - inițializată`);
  } else {
    console.log(`❌ ${stateVar} - nu este inițializată`);
  }
});

// 3. Verifică dacă toate hook-urile sunt folosite corect
console.log('\n📋 Verificare utilizare hook-uri:');
const hookUsages = [
  { hook: 'useReportContext', destructured: ['userReports', 'allReports', 'loading', 'error', 'getUserReports', 'getAllReports', 'getAllReportsWithDateFilter', 'deleteBearReport', 'clearError'] },
  { hook: 'useRoleAccess', destructured: ['canViewOfficialReports'] }
];

hookUsages.forEach(({ hook, destructured }) => {
  if (content.includes(`const {`) && content.includes(`} = ${hook}()`)) {
    console.log(`✅ ${hook} - folosit corect`);
    destructured.forEach(prop => {
      if (content.includes(prop)) {
        console.log(`  ✅ ${prop} - folosit`);
      } else {
        console.log(`  ❌ ${prop} - nu este folosit`);
      }
    });
  } else {
    console.log(`❌ ${hook} - nu este folosit corect`);
  }
});

// 4. Verifică dacă toate useEffect-urile sunt definite corect
console.log('\n📋 Verificare useEffect hooks:');
const useEffectMatches = content.match(/useEffect\([^}]+\}/g) || [];
console.log(`Găsite ${useEffectMatches.length} useEffect hooks`);

useEffectMatches.forEach((effect, index) => {
  console.log(`✅ useEffect ${index + 1} - definit`);
});

// 5. Verifică dacă există probleme cu dependențele în useEffect
const useEffectWithDeps = content.match(/useEffect\([^}]+\}, \[[^\]]*\]/g) || [];
console.log(`\nGăsite ${useEffectWithDeps.length} useEffect hooks cu dependențe`);

// 6. Verifică dacă toate stilurile necesare sunt definite
console.log('\n📋 Verificare stiluri:');
const styleMatches = content.match(/styles\.(\w+)/g) || [];
const uniqueStyles = [...new Set(styleMatches.map(match => match.replace('styles.', '')))];

console.log(`Găsite ${uniqueStyles.length} stiluri folosite:`);
uniqueStyles.forEach(style => {
  console.log(`  - ${style}`);
});

// Verifică dacă StyleSheet.create conține toate stilurile
const styleSheetMatch = content.match(/StyleSheet\.create\(\{([^}]+)\}\)/s);
if (styleSheetMatch) {
  const styleDefinitions = styleSheetMatch[1];
  const missingStyles = uniqueStyles.filter(style => !styleDefinitions.includes(`${style}:`));
  
  if (missingStyles.length === 0) {
    console.log('✅ Toate stilurile sunt definite');
  } else {
    console.log('❌ Stiluri lipsă:');
    missingStyles.forEach(style => console.log(`  - ${style}`));
  }
} else {
  console.log('❌ StyleSheet.create nu a fost găsit');
}

console.log('\n🎯 Simulare probleme runtime completă!');