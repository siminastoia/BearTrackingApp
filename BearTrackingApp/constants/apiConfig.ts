/**
 * Configurări API pentru serviciile externe
 */

// IMPORTANT: Pentru producție, folosește variabile de mediu!
// Pentru dezvoltare, API key-ul este configurat direct
export const API_CONFIG = {
  // API Key pentru OpenAI - configurat pentru dezvoltare
  OPENAI_API_KEY: process.env.EXPO_PUBLIC_OPENAI_API_KEY || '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',
  
  // Configurări OpenAI - folosim modelul recomandat
  OPENAI_MODEL: 'gpt-4o-mini', // Model mai nou și mai eficient
  
  // Limitări pentru siguranță și performanță
  MAX_TOKENS: 800, // Mărit pentru răspunsuri mai detaliate
  TEMPERATURE: 0.3, // Răspunsuri consistente pentru siguranță
  
  // Timeout pentru cereri (în milisecunde)
  REQUEST_TIMEOUT: 30000,
};

// Verifică dacă API key-ul este configurat
export const isOpenAIConfigured = (): boolean => {
  const key = API_CONFIG.OPENAI_API_KEY;
  return key !== 'your-api-key-here' && 
         key.length > 0 && 
         key.startsWith('sk-');
};