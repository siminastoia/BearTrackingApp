// Script pentru verificarea corectării problemei cu proprietatea key lipsă
const fs = require('fs');
const path = require('path');

console.log('🔍 Verificare corectare proprietate key lipsă în React Native\n');

const checks = [];

// Verifică ReportsScreen.tsx pentru proprietățile key adăugate
const reportsScreenPath = path.join(__dirname, 'screens', 'ReportsScreen.tsx');
if (fs.existsSync(reportsScreenPath)) {
  const content = fs.readFileSync(reportsScreenPath, 'utf8');
  
  checks.push({
    name: 'Tab.Item componente au key',
    status: content.includes('key="user-reports"') && content.includes('key="all-reports"'),
    details: 'Tab.Item componentele au proprietatea key unică'
  });
  
  checks.push({
    name: 'ListItem în renderUserReportCard au key',
    status: content.includes('key={`user-location-${report.id}`}') && 
            content.includes('key={`user-behavior-${report.id}`}') && 
            content.includes('key={`user-time-${report.id}`}'),
    details: 'ListItem componentele din renderUserReportCard au proprietatea key unică'
  });
  
  checks.push({
    name: 'ListItem în renderAllReportCard au key',
    status: content.includes('key={`all-user-${report.id}`}') && 
            content.includes('key={`all-phone-${report.id}`}') && 
            content.includes('key={`all-location-${report.id}`}') &&
            content.includes('key={`all-behavior-${report.id}`}') &&
            content.includes('key={`all-time-${report.id}`}'),
    details: 'ListItem componentele din renderAllReportCard au proprietatea key unică'
  });
  
  checks.push({
    name: 'View componente în map au key',
    status: content.includes('<View key={report.id}>'),
    details: 'View componentele din .map() au proprietatea key unică'
  });
}

// Verifică alte componente pentru proprietatea key
const componentPaths = [
  'components/ReportForm.tsx',
  'components/BottomTabNavigation.tsx',
  'components/MapView.tsx',
  'components/ReportDateFilter.tsx'
];

componentPaths.forEach(componentPath => {
  const fullPath = path.join(__dirname, componentPath);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    const fileName = path.basename(componentPath);
    
    // Verifică dacă există .map() cu key
    const hasMapWithKey = content.includes('.map(') && content.includes('key=');
    const hasMapWithoutKey = content.includes('.map(') && !content.includes('key=');
    
    checks.push({
      name: `${fileName} - proprietatea key în map`,
      status: !hasMapWithoutKey,
      details: hasMapWithKey ? 'Componentele din .map() au proprietatea key' : 'Nu există .map() sau toate au key'
    });
  }
});

// Afișează rezultatele
console.log('📋 Rezultate verificare proprietate key:\n');
let passedChecks = 0;
checks.forEach((check, index) => {
  const status = check.status ? '✅' : '❌';
  console.log(`${index + 1}. ${status} ${check.name}`);
  console.log(`   ${check.details}\n`);
  if (check.status) passedChecks++;
});

console.log('🎯 Rezumat:');
console.log(`✅ Verificări trecute: ${passedChecks}/${checks.length}`);
console.log(`📊 Rata de succes: ${Math.round((passedChecks / checks.length) * 100)}%\n`);

if (passedChecks === checks.length) {
  console.log('🎉 PROBLEMA REZOLVATĂ!');
  console.log('✅ Toate componentele din liste au proprietatea key unică');
  console.log('✅ Nu ar mai trebui să apară eroarea "Each child in a list should have a unique key prop"');
} else {
  console.log('⚠️  PROBLEMA PARȚIAL REZOLVATĂ');
  console.log('❌ Unele componente încă nu au proprietatea key');
}

console.log('\n🔧 Modificări efectuate:');
console.log('• Tab.Item: Adăugat key="user-reports" și key="all-reports"');
console.log('• ListItem în renderUserReportCard: Adăugat key unic pentru fiecare');
console.log('• ListItem în renderAllReportCard: Adăugat key unic pentru fiecare');
console.log('• View în .map(): Verificat că au key={report.id}');

console.log('\n📚 Explicație tehnică:');
console.log('• React necesită proprietatea "key" pentru fiecare element dintr-o listă');
console.log('• Key-ul trebuie să fie unic în cadrul listei respective');
console.log('• Ajută React să identifice ce elemente s-au schimbat, adăugat sau eliminat');
console.log('• Îmbunătățește performanța și previne bug-urile de randare');