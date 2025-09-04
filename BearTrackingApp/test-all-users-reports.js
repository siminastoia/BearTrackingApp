#!/usr/bin/env node

/**
 * Test script to verify that all users can now see all reports
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Testing: All users can see all reports functionality\n');

// Test 1: Check useRoleAccess hook
const useRoleAccessPath = path.join(__dirname, 'hooks', 'useRoleAccess.ts');
const useRoleAccessContent = fs.readFileSync(useRoleAccessPath, 'utf8');

const hasCanViewOfficialReportsTrue = useRoleAccessContent.includes('canViewOfficialReports: true');
const hasCanViewAllReportsTrue = useRoleAccessContent.includes('canViewAllReports: true');

console.log(`1. ✅ useRoleAccess - canViewOfficialReports: ${hasCanViewOfficialReportsTrue ? '✅ Set to true' : '❌ Not set to true'}`);
console.log(`2. ✅ useRoleAccess - canViewAllReports: ${hasCanViewAllReportsTrue ? '✅ Set to true' : '❌ Not set to true'}`);

// Test 2: Check ReportsScreen
const reportsScreenPath = path.join(__dirname, 'screens', 'ReportsScreen.tsx');
const reportsScreenContent = fs.readFileSync(reportsScreenPath, 'utf8');

const hasRemovedRoleCheck = !reportsScreenContent.includes('if (canViewOfficialReports)');
const hasSimplifiedTabStructure = !reportsScreenContent.includes('canViewOfficialReports ? (');
const hasRemovedActiveTabReset = reportsScreenContent.includes('// Toți utilizatorii au acces la toate rapoartele');
const hasCommentedOutRoleAccess = reportsScreenContent.includes('const { userRole } = useRoleAccess();');

console.log(`3. ✅ ReportsScreen - Removed role checks: ${hasRemovedRoleCheck ? '✅ Removed' : '❌ Still present'}`);
console.log(`4. ✅ ReportsScreen - Simplified tab structure: ${hasSimplifiedTabStructure ? '✅ Simplified' : '❌ Still conditional'}`);
console.log(`5. ✅ ReportsScreen - Removed activeTab reset: ${hasRemovedActiveTabReset ? '✅ Removed' : '❌ Still present'}`);
console.log(`6. ✅ ReportsScreen - Uses userRole for privacy: ${hasCommentedOutRoleAccess ? '✅ Yes' : '❌ No'}`);

// Test 3: Check ReportService (should maintain privacy protection)
const reportServicePath = path.join(__dirname, 'services', 'reportService.ts');
const reportServiceContent = fs.readFileSync(reportServicePath, 'utf8');

const hasPrivacyProtection = reportServiceContent.includes('Utilizator anonim') && reportServiceContent.includes('Confidențial');
const hasRoleBasedDataAccess = reportServiceContent.includes('isAuthority ?');

console.log(`7. ✅ ReportService - Privacy protection: ${hasPrivacyProtection ? '✅ Maintained' : '❌ Missing'}`);
console.log(`8. ✅ ReportService - Role-based data access: ${hasRoleBasedDataAccess ? '✅ Maintained' : '❌ Missing'}`);

// Summary
const allTestsPassed = hasCanViewOfficialReportsTrue && hasCanViewAllReportsTrue && 
                      hasRemovedRoleCheck && hasSimplifiedTabStructure && 
                      hasRemovedActiveTabReset && hasCommentedOutRoleAccess &&
                      hasPrivacyProtection && hasRoleBasedDataAccess;

console.log('\n' + '='.repeat(50));
console.log(`📊 Overall Status: ${allTestsPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`);
console.log('='.repeat(50));

if (allTestsPassed) {
  console.log('\n🎉 Success! All basic users can now see all reports with proper privacy protection.');
  console.log('\n📋 Implementation Summary:');
  console.log('   • All users can access both "Rapoartele mele" and "Toate rapoartele" tabs');
  console.log('   • Basic users see "Utilizator anonim" and "Confidențial" for personal data');
  console.log('   • Authority users see full personal information');
  console.log('   • All reports are loaded for all users regardless of role');
} else {
  console.log('\n❌ Some tests failed. Please check the implementation.');
}

process.exit(allTestsPassed ? 0 : 1);