/**
 * Configurări API pentru serviciile externe
 */

// IMPORTANT: For production, use environment variables!
// API keys should never be hardcoded in production code
export const API_CONFIG = {
  // OpenAI API Key - configured from environment variables
  OPENAI_API_KEY: process.env.EXPO_PUBLIC_OPENAI_API_KEY || 'your-openai-api-key-here',
  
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