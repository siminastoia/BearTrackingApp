// Test simplu pentru verificarea importului ReportsScreen
const fs = require('fs');
const path = require('path');

// Verifică dacă fișierul ReportsScreen.tsx există
const reportsScreenPath = path.join(__dirname, 'screens', 'ReportsScreen.tsx');
if (fs.existsSync(reportsScreenPath)) {
  console.log('✅ ReportsScreen.tsx există');
} else {
  console.log('❌ ReportsScreen.tsx nu există');
  process.exit(1);
}

// Verifică dacă toate dependențele necesare există
const requiredFiles = [
  'contexts/ReportContext.tsx',
  'hooks/useRoleAccess.ts',
  'types/report.ts',
  'utils/locationUtils.ts',
  'components/ReportDateFilter.tsx',
  'utils/dateUtils.ts'
];

let allFilesExist = true;
requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file} există`);
  } else {
    console.log(`❌ ${file} nu există`);
    allFilesExist = false;
  }
});

if (allFilesExist) {
  console.log('\n🎉 Toate fișierele necesare pentru ReportsScreen există!');
} else {
  console.log('\n❌ Lipsesc unele fișiere necesare pentru ReportsScreen');
  process.exit(1);
}

// Verifică sintaxa de bază a fișierului ReportsScreen
const reportsScreenContent = fs.readFileSync(reportsScreenPath, 'utf8');

// Verifică dacă exportul principal există
if (reportsScreenContent.includes('export const ReportsScreen')) {
  console.log('✅ Export principal ReportsScreen găsit');
} else {
  console.log('❌ Export principal ReportsScreen nu a fost găsit');
}

// Verifică dacă importurile principale există
const requiredImports = [
  'useReportContext',
  'useRoleAccess',
  'BearReport',
  'LocationUtils',
  'ReportDateFilter',
  'DateUtils'
];

requiredImports.forEach(importName => {
  if (reportsScreenContent.includes(importName)) {
    console.log(`✅ Import ${importName} găsit`);
  } else {
    console.log(`❌ Import ${importName} nu a fost găsit`);
  }
});

console.log('\n✅ Verificarea ReportsScreen completă!');