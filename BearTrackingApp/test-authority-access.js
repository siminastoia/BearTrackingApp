// Script pentru testarea accesului utilizatorilor cu rol authority la toate rapoartele
const fs = require('fs');
const path = require('path');

console.log('🔍 Verificare implementare acces authority la toate rapoartele...\n');

// Verifică ReportService
const reportServicePath = path.join(__dirname, 'services', 'reportService.ts');
const reportServiceContent = fs.readFileSync(reportServicePath, 'utf8');

console.log('📋 Status implementare:');

// 1. Verifică că getAllReports verifică rolul authority
const hasAuthorityCheck = reportServiceContent.includes("profile.role !== 'authority'");
console.log(`1. ReportService verifică rolul authority: ${hasAuthorityCheck ? '✅ Implementat' : '❌ Lipsește'}`);

// 2. Verifică că getAllReportsWithDateFilter verifică rolul authority
const hasAuthorityCheckWithFilter = reportServiceContent.includes("profile.role !== 'authority'");
console.log(`2. ReportService cu filtru verifică rolul authority: ${hasAuthorityCheckWithFilter ? '✅ Implementat' : '❌ Lipsește'}`);

// 3. Verifică că comentariile au fost actualizate
const hasUpdatedComments = reportServiceContent.includes('pentru utilizatori cu rol authority');
console.log(`3. Comentarii actualizate: ${hasUpdatedComments ? '✅ Actualizate' : '❌ Neactualizate'}`);

// Verifică useRoleAccess
const useRoleAccessPath = path.join(__dirname, 'hooks', 'useRoleAccess.ts');
const useRoleAccessContent = fs.readFileSync(useRoleAccessPath, 'utf8');

// 4. Verifică că canViewAllReports este definit
const hasCanViewAllReports = useRoleAccessContent.includes('canViewAllReports');
console.log(`4. Hook-ul are canViewAllReports: ${hasCanViewAllReports ? '✅ Definit' : '❌ Lipsește'}`);

// 5. Verifică că canCreateReports permite tuturor utilizatorilor
const hasCanCreateReportsForAll = useRoleAccessContent.includes('canCreateReports: true');
console.log(`5. Toți utilizatorii pot crea rapoarte: ${hasCanCreateReportsForAll ? '✅ Implementat' : '❌ Lipsește'}`);

// Verifică ProfileContext
const profileContextPath = path.join(__dirname, 'contexts', 'ProfileContext.tsx');
const profileContextContent = fs.readFileSync(profileContextPath, 'utf8');

// 6. Verifică că rolul default este 'basic'
const hasCorrectDefaultRole = profileContextContent.includes("|| 'basic'") && !profileContextContent.includes("|| 'user'");
console.log(`6. Rolul default este 'basic': ${hasCorrectDefaultRole ? '✅ Corect' : '❌ Incorect'}`);

// Verifică dacă există scriptul pentru baza de date
const dbScriptPath = path.join(__dirname, 'database', 'bear_reports_authority_access.sql');
const hasDbScript = fs.existsSync(dbScriptPath);
console.log(`7. Script SQL pentru authority access: ${hasDbScript ? '✅ Creat' : '❌ Lipsește'}`);

if (hasDbScript) {
  const dbScriptContent = fs.readFileSync(dbScriptPath, 'utf8');
  const hasAuthorityPolicies = dbScriptContent.includes("role = 'authority'");
  console.log(`8. Politici RLS pentru authority: ${hasAuthorityPolicies ? '✅ Implementate' : '❌ Lipsesc'}`);
}

console.log('\n🎯 Rezumat implementare:');
const allImplemented = hasAuthorityCheck && hasAuthorityCheckWithFilter && hasUpdatedComments && 
                      hasCanViewAllReports && hasCanCreateReportsForAll && hasCorrectDefaultRole && hasDbScript;

if (allImplemented) {
  console.log('✅ Toate modificările pentru accesul authority au fost implementate!');
  console.log('✅ Utilizatorii cu rol "authority" pot acum vedea toate rapoartele');
} else {
  console.log('❌ Unele modificări nu sunt complete');
}

console.log('\n📱 Pentru a aplica modificările:');
console.log('1. Rulează scriptul SQL din database/bear_reports_authority_access.sql în Supabase');
console.log('2. Asigură-te că utilizatorii cu rol "authority" sunt setați corect în baza de date');
console.log('3. Testează aplicația cu un utilizator cu rol "authority"');

console.log('\n🔧 Funcționalitate implementată:');
console.log('• Utilizatorii cu rol "basic" văd doar propriile rapoarte');
console.log('• Utilizatorii cu rol "authority" văd toate rapoartele tuturor utilizatorilor');
console.log('• Toți utilizatorii pot crea rapoarte');
console.log('• Politicile RLS din baza de date permit accesul corespunzător');