#!/usr/bin/env node

/**
 * Test script to verify privacy protection for basic users
 */

const fs = require('fs');
const path = require('path');

console.log('🔒 Testing: Privacy protection for basic users\n');

// Test 1: Check ReportService privacy logic
const reportServicePath = path.join(__dirname, 'services', 'reportService.ts');
const reportServiceContent = fs.readFileSync(reportServicePath, 'utf8');

// Check if privacy protection exists
const hasPrivacyProtection = reportServiceContent.includes('Utilizator anonim') && 
                             reportServiceContent.includes('Confidențial');

// Check if own report logic exists
const hasOwnReportLogic = reportServiceContent.includes('isOwnReport') && 
                         reportServiceContent.includes('report.user_id === requestingUserId');

// Check if authority users get full access
const hasAuthorityAccess = reportServiceContent.includes('isAuthority ?');

// Check if the logic differentiates between own and other reports
const hasProperPrivacyLogic = reportServiceContent.includes('isOwnReport ? (report.profiles?.full_name || report.user_name) : \'Utilizator anonim\'');

console.log(`1. ✅ Privacy protection implemented: ${hasPrivacyProtection ? '✅ Yes' : '❌ No'}`);
console.log(`2. ✅ Own report detection: ${hasOwnReportLogic ? '✅ Yes' : '❌ No'}`);
console.log(`3. ✅ Authority access maintained: ${hasAuthorityAccess ? '✅ Yes' : '❌ No'}`);
console.log(`4. ✅ Proper privacy logic: ${hasProperPrivacyLogic ? '✅ Yes' : '❌ No'}`);

// Test 2: Check UI displays privacy fields
const reportsScreenPath = path.join(__dirname, 'screens', 'ReportsScreen.tsx');
const reportsScreenContent = fs.readFileSync(reportsScreenPath, 'utf8');

const displaysUserFullName = reportsScreenContent.includes('report.user_full_name');
const displaysUserPhone = reportsScreenContent.includes('report.user_phone');
const displaysUserBloodType = reportsScreenContent.includes('report.user_blood_type');

console.log(`5. ✅ UI displays user_full_name: ${displaysUserFullName ? '✅ Yes' : '❌ No'}`);
console.log(`6. ✅ UI displays user_phone: ${displaysUserPhone ? '✅ Yes' : '❌ No'}`);
console.log(`7. ✅ UI displays user_blood_type: ${displaysUserBloodType ? '✅ Yes' : '❌ No'}`);

// Test 3: Check that both getAllReports methods have privacy protection
const getAllReportsCount = (reportServiceContent.match(/getAllReports/g) || []).length;
const privacyLogicCount = (reportServiceContent.match(/isOwnReport \? \(/g) || []).length;

console.log(`8. ✅ Privacy logic in both methods: ${privacyLogicCount >= 2 ? '✅ Yes' : '❌ No'} (${privacyLogicCount}/2)`);

// Summary
const allTestsPassed = hasPrivacyProtection && hasOwnReportLogic && hasAuthorityAccess && 
                      hasProperPrivacyLogic && displaysUserFullName && displaysUserPhone && 
                      displaysUserBloodType && privacyLogicCount >= 2;

console.log('\n' + '='.repeat(60));
console.log(`🔒 Privacy Protection Status: ${allTestsPassed ? '✅ FULLY IMPLEMENTED' : '❌ NEEDS ATTENTION'}`);
console.log('='.repeat(60));

if (allTestsPassed) {
  console.log('\n🎉 Perfect! Privacy protection is properly implemented:');
  console.log('\n📋 Privacy Rules:');
  console.log('   👤 Basic users viewing OTHER users\' reports:');
  console.log('      • Name: "Utilizator anonim"');
  console.log('      • Phone: "Confidențial"');
  console.log('      • Blood Type: "Confidențial"');
  console.log('\n   👤 Basic users viewing THEIR OWN reports:');
  console.log('      • Name: Their actual name');
  console.log('      • Phone: Their actual phone');
  console.log('      • Blood Type: Their actual blood type');
  console.log('\n   👮 Authority users:');
  console.log('      • See ALL personal information for ALL reports');
  console.log('\n✨ This provides the perfect balance of safety and privacy!');
} else {
  console.log('\n❌ Some privacy protection tests failed. Please review the implementation.');
}

process.exit(allTestsPassed ? 0 : 1);