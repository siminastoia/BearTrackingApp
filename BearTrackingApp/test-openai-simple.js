/**
 * Test simplu pentru API-ul OpenAI
 * Rulează: node test-openai-simple.js
 */

const OpenAI = require('openai');

// Configurare
const API_KEY = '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';
const MODEL = 'gpt-4o-mini';

const SYSTEM_PROMPT = `Ești un asistent AI specializat în siguranța întâlnirilor cu animale sălbatice, în special urși, în România. 

REGULI IMPORTANTE:
- Răspunde DOAR în română
- Oferă răspunsuri concrete, specifice și practice
- Folosește informații precise despre comportamentul urșilor din România
- Nu recomanda niciodată apropierea de urși
- Nu recomanda hrănirea animalelor sălbatice
- Nu sugera acțiuni violente împotriva animalelor
- Încheie fiecare răspuns cu: "IMPORTANT: În situații de urgență, sună 112!"
- Oferă sfaturi practice cu pași clari de acțiune
- Bazează-te pe bunele practici de siguranță în natură
- Adaptează răspunsul la contextul specific al întrebării
- Menționează distanțe, timpi și măsuri concrete când este relevant

CONTEXT ROMÂNIA:
- Urșii carpați sunt prezenți în Carpați, Munții Apuseni și alte zone montane
- Sezonul activ: martie-noiembrie
- Perioadele critice: primăvara cu puii, toamna înainte de hibernare
- Zonele de risc: pădurile de foioase cu fructe, aproape de cursuri de apă

Scopul tău este să ajuți utilizatorii să rămână în siguranță în natură și să știe cum să reactioneze în întâlniri cu animale sălbatice.`;

async function testOpenAI() {
  console.log('🤖 Testare ChatGPT pentru Bear Tracking App...\n');

  // Verifică API Key
  console.log('1. Verificare API Key...');
  if (!API_KEY || API_KEY === 'your-api-key-here' || !API_KEY.startsWith('sk-')) {
    console.log('   ❌ API Key invalid!');
    return;
  }
  console.log('   ✅ API Key valid\n');

  // Inițializează clientul OpenAI
  const openai = new OpenAI({
    apiKey: API_KEY,
    timeout: 30000,
  });

  // Test 1: Conexiune simplă
  console.log('2. Test conexiune...');
  try {
    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: SYSTEM_PROMPT
        },
        {
          role: 'user',
          content: 'Salut! Poți să îmi confirmi că funcționezi corect? Răspunde scurt în română.'
        }
      ],
      max_tokens: 100,
      temperature: 0.3,
    });

    if (response.choices && response.choices[0] && response.choices[0].message) {
      console.log('   ✅ Conexiune reușită!');
      console.log(`   📝 Răspuns: ${response.choices[0].message.content}`);
      console.log(`   📊 Tokens folosiți: ${response.usage?.total_tokens || 'N/A'}\n`);
    } else {
      console.log('   ❌ Răspuns invalid de la OpenAI');
      return;
    }
  } catch (error) {
    console.log('   ❌ Eroare la testarea conexiunii!');
    console.log(`   🔍 Detalii: ${error.message}`);
    return;
  }

  // Test 2: Întrebare despre siguranța cu urșii
  console.log('3. Test întrebare despre siguranța cu urșii...');
  try {
    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: SYSTEM_PROMPT
        },
        {
          role: 'user',
          content: 'Ce fac dacă văd un urs în pădure?'
        }
      ],
      max_tokens: 800,
      temperature: 0.3,
    });

    if (response.choices && response.choices[0] && response.choices[0].message) {
      console.log('   ✅ Răspuns primit cu succes!');
      console.log(`   📝 Răspuns (primele 300 caractere):`);
      console.log(`   ${response.choices[0].message.content.substring(0, 300)}...`);
      console.log(`   📊 Tokens folosiți: ${response.usage?.total_tokens || 'N/A'}\n`);
    } else {
      console.log('   ❌ Răspuns invalid de la OpenAI');
      return;
    }
  } catch (error) {
    console.log('   ❌ Eroare la întrebarea de siguranță!');
    console.log(`   🔍 Detalii: ${error.message}`);
    return;
  }

  console.log('🎉 Toate testele au trecut cu succes!');
  console.log('\n📋 Următorii pași:');
  console.log('   1. ChatGPT este configurat corect');
  console.log('   2. Pornește aplicația cu: npm start');
  console.log('   3. Navighează la Asistentul AI din HomeScreen');
  console.log('   4. Testează întrebări când ești online');
}

// Rulează testul
testOpenAI().catch(error => {
  console.error('❌ Eroare generală:', error.message);
});