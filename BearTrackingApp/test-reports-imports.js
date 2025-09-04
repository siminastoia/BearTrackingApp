// Test pentru verificarea importurilor ReportsScreen
const fs = require('fs');
const path = require('path');

console.log('🔍 Verificare importuri ReportsScreen...\n');

const reportsScreenPath = path.join(__dirname, 'screens', 'ReportsScreen.tsx');
const content = fs.readFileSync(reportsScreenPath, 'utf8');

// Extrage toate importurile
const importRegex = /import\s+(?:{[^}]+}|\*\s+as\s+\w+|\w+)\s+from\s+['"]([^'"]+)['"]/g;
const imports = [];
let match;

while ((match = importRegex.exec(content)) !== null) {
  imports.push({
    statement: match[0],
    path: match[1]
  });
}

console.log('📋 Importuri găsite:');
imports.forEach(({ statement, path: importPath }) => {
  console.log(`  ${statement}`);
  
  // Verifică dacă fișierul importat există (pentru importurile relative)
  if (importPath.startsWith('.')) {
    let resolvedPath;
    if (importPath.endsWith('.tsx') || importPath.endsWith('.ts')) {
      resolvedPath = path.resolve(path.dirname(reportsScreenPath), importPath);
    } else {
      // Încearcă cu extensiile .ts și .tsx
      const basePath = path.resolve(path.dirname(reportsScreenPath), importPath);
      if (fs.existsSync(basePath + '.ts')) {
        resolvedPath = basePath + '.ts';
      } else if (fs.existsSync(basePath + '.tsx')) {
        resolvedPath = basePath + '.tsx';
      } else {
        resolvedPath = basePath;
      }
    }
    
    if (fs.existsSync(resolvedPath)) {
      console.log(`    ✅ Fișier găsit: ${resolvedPath}`);
    } else {
      console.log(`    ❌ Fișier lipsă: ${resolvedPath}`);
    }
  } else {
    console.log(`    📦 Dependență externă: ${importPath}`);
  }
});

// Verifică funcțiile și hook-urile folosite
console.log('\n📋 Hook-uri și funcții folosite:');
const hooks = [
  'useState', 'useEffect', 'useReportContext', 'useRoleAccess'
];

hooks.forEach(hook => {
  if (content.includes(hook)) {
    console.log(`✅ ${hook} - folosit`);
  } else {
    console.log(`❌ ${hook} - nu este folosit`);
  }
});

// Verifică componentele React Native folosite
console.log('\n📋 Componente React Native folosite:');
const components = [
  'View', 'Text', 'ScrollView', 'TouchableOpacity', 'FlatList', 
  'TextInput', 'Alert', 'RefreshControl', 'SafeAreaView'
];

components.forEach(component => {
  if (content.includes(component)) {
    console.log(`✅ ${component} - folosit`);
  } else {
    console.log(`❌ ${component} - nu este folosit`);
  }
});

// Verifică componentele react-native-elements folosite
console.log('\n📋 Componente react-native-elements folosite:');
const elementsComponents = [
  'Header', 'ListItem', 'Button', 'Tab', 'TabView', 'Badge'
];

elementsComponents.forEach(component => {
  if (content.includes(component)) {
    console.log(`✅ ${component} - folosit`);
  } else {
    console.log(`❌ ${component} - nu este folosit`);
  }
});

console.log('\n🎯 Verificare importuri completă!');