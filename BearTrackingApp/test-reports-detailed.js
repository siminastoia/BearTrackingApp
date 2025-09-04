// Test detaliat pentru identificarea problemelor cu ReportsScreen
const fs = require('fs');
const path = require('path');

console.log('🔍 Verificare detaliată ReportsScreen...\n');

// 1. Verifică dacă toate hook-urile și contextele sunt disponibile
const contextFiles = [
  { file: 'contexts/ReportContext.tsx', exports: ['useReportContext', 'ReportProvider'] },
  { file: 'contexts/AuthContext.tsx', exports: ['useAuth', 'AuthProvider'] },
  { file: 'contexts/ProfileContext.tsx', exports: ['useProfile', 'ProfileProvider'] },
  { file: 'hooks/useRoleAccess.ts', exports: ['useRoleAccess'] }
];

console.log('📋 Verificare contexte și hook-uri:');
contextFiles.forEach(({ file, exports }) => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    exports.forEach(exportName => {
      if (content.includes(`export const ${exportName}`) || content.includes(`export { ${exportName}`)) {
        console.log(`✅ ${file} - ${exportName}`);
      } else {
        console.log(`❌ ${file} - ${exportName} nu este exportat`);
      }
    });
  } else {
    console.log(`❌ ${file} nu există`);
  }
});

// 2. Verifică tipurile necesare
console.log('\n📋 Verificare tipuri:');
const typeFiles = [
  { file: 'types/report.ts', types: ['BearReport', 'BearReportWithUserInfo', 'BearReportFormData'] },
  { file: 'types/location.ts', types: ['LocationCoordinates'] },
  { file: 'types/profile.ts', types: ['UserRole'] }
];

typeFiles.forEach(({ file, types }) => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    types.forEach(typeName => {
      if (content.includes(`export interface ${typeName}`) || content.includes(`export type ${typeName}`)) {
        console.log(`✅ ${file} - ${typeName}`);
      } else {
        console.log(`❌ ${file} - ${typeName} nu este exportat`);
      }
    });
  } else {
    console.log(`❌ ${file} nu există`);
  }
});

// 3. Verifică serviciile
console.log('\n📋 Verificare servicii:');
const serviceFiles = [
  { file: 'services/reportService.ts', exports: ['ReportService'] },
  { file: 'services/profileService.ts', exports: ['ProfileService'] }
];

serviceFiles.forEach(({ file, exports }) => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    exports.forEach(exportName => {
      if (content.includes(`export class ${exportName}`) || content.includes(`export const ${exportName}`)) {
        console.log(`✅ ${file} - ${exportName}`);
      } else {
        console.log(`❌ ${file} - ${exportName} nu este exportat`);
      }
    });
  } else {
    console.log(`❌ ${file} nu există`);
  }
});

// 4. Verifică utilitățile
console.log('\n📋 Verificare utilități:');
const utilFiles = [
  { file: 'utils/dateUtils.ts', exports: ['DateUtils', 'DateFilterType'] },
  { file: 'utils/locationUtils.ts', exports: ['LocationUtils'] }
];

utilFiles.forEach(({ file, exports }) => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    exports.forEach(exportName => {
      if (content.includes(`export class ${exportName}`) || 
          content.includes(`export type ${exportName}`) ||
          content.includes(`export const ${exportName}`)) {
        console.log(`✅ ${file} - ${exportName}`);
      } else {
        console.log(`❌ ${file} - ${exportName} nu este exportat`);
      }
    });
  } else {
    console.log(`❌ ${file} nu există`);
  }
});

// 5. Verifică componentele
console.log('\n📋 Verificare componente:');
const componentFiles = [
  { file: 'components/ReportDateFilter.tsx', exports: ['ReportDateFilter'] }
];

componentFiles.forEach(({ file, exports }) => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    exports.forEach(exportName => {
      if (content.includes(`export const ${exportName}`)) {
        console.log(`✅ ${file} - ${exportName}`);
      } else {
        console.log(`❌ ${file} - ${exportName} nu este exportat`);
      }
    });
  } else {
    console.log(`❌ ${file} nu există`);
  }
});

// 6. Verifică dependențele externe
console.log('\n📋 Verificare dependențe externe:');
const packageJsonPath = path.join(__dirname, 'package.json');
if (fs.existsSync(packageJsonPath)) {
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  const requiredDeps = [
    'react-native-elements',
    '@expo/vector-icons',
    'react-native-safe-area-context'
  ];
  
  requiredDeps.forEach(dep => {
    if (packageJson.dependencies && packageJson.dependencies[dep]) {
      console.log(`✅ ${dep} - ${packageJson.dependencies[dep]}`);
    } else {
      console.log(`❌ ${dep} nu este instalat`);
    }
  });
} else {
  console.log('❌ package.json nu există');
}

console.log('\n🎯 Verificare completă!');