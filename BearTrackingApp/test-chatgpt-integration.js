/**
 * Script de testare pentru integrarea ChatGPT
 * Rulează: node test-chatgpt-integration.js
 */

const { OpenAIService } = require('./services/openAIService');

async function testChatGPTIntegration() {
  console.log('🤖 Testare integrare ChatGPT...\n');

  // Test 1: Verifică configurarea
  console.log('1. Verificare configurare...');
  const isConfigured = OpenAIService.isConfigured();
  console.log(`   ✅ API Key configurat: ${isConfigured ? 'DA' : 'NU'}\n`);

  if (!isConfigured) {
    console.log('❌ API Key nu este configurat corect!');
    console.log('   Verifică fișierul constants/apiConfig.ts');
    return;
  }

  // Test 2: Test de conexiune
  console.log('2. Test conexiune cu OpenAI...');
  try {
    const connectionTest = await OpenAIService.testConnection();
    if (connectionTest.success) {
      console.log('   ✅ Conexiune reușită!');
      console.log(`   📝 Răspuns: ${connectionTest.message}`);
      if (connectionTest.usage) {
        console.log(`   📊 Tokens folosiți: ${connectionTest.usage.total_tokens}`);
      }
    } else {
      console.log('   ❌ Conexiune eșuată!');
      console.log(`   🔍 Eroare: ${connectionTest.error}`);
    }
  } catch (error) {
    console.log('   ❌ Eroare la testarea conexiunii!');
    console.log(`   🔍 Detalii: ${error.message}`);
  }

  console.log('\n3. Test întrebare despre siguranța cu urșii...');
  try {
    const safetyTest = await OpenAIService.askChatGPT('Ce fac dacă văd un urs în pădure?');
    if (safetyTest.success) {
      console.log('   ✅ Răspuns primit cu succes!');
      console.log(`   📝 Răspuns: ${safetyTest.message?.substring(0, 200)}...`);
      if (safetyTest.usage) {
        console.log(`   📊 Tokens folosiți: ${safetyTest.usage.total_tokens}`);
      }
    } else {
      console.log('   ❌ Eroare la întrebarea de siguranță!');
      console.log(`   🔍 Eroare: ${safetyTest.error}`);
    }
  } catch (error) {
    console.log('   ❌ Eroare la testarea întrebării!');
    console.log(`   🔍 Detalii: ${error.message}`);
  }

  console.log('\n🎉 Test completat!');
  console.log('\n📋 Următorii pași:');
  console.log('   1. Dacă testele au trecut, ChatGPT este configurat corect');
  console.log('   2. Pornește aplicația cu: npm start');
  console.log('   3. Navighează la Asistentul AI din HomeScreen');
  console.log('   4. Testează întrebări când ești online');
}

// Rulează testul
testChatGPTIntegration().catch(console.error);