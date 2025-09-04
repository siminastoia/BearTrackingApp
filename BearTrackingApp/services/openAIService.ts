/**
 * Serviciu pentru integrarea cu OpenAI ChatGPT API
 * Folosește biblioteca oficială OpenAI pentru o integrare mai robustă
 */

import OpenAI from 'openai';
import { API_CONFIG, isOpenAIConfigured } from '../constants/apiConfig';
import { SYSTEM_PROMPT_ONLINE } from '../constants/aiAssistant';

export interface OpenAIResponse {
  success: boolean;
  message?: string;
  error?: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export class OpenAIService {
  private static openaiClient: OpenAI | null = null;

  /**
   * Inițializează clientul OpenAI
   */
  private static getClient(): OpenAI {
    if (!this.openaiClient) {
      this.openaiClient = new OpenAI({
        apiKey: API_CONFIG.OPENAI_API_KEY,
        timeout: API_CONFIG.REQUEST_TIMEOUT,
      });
    }
    return this.openaiClient;
  }

  /**
   * Verifică dacă serviciul este configurat corect
   */
  static isConfigured(): boolean {
    return isOpenAIConfigured();
  }

  /**
   * Trimite o întrebare către ChatGPT și returnează răspunsul
   */
  static async askChatGPT(userQuestion: string): Promise<OpenAIResponse> {
    if (!this.isConfigured()) {
      return {
        success: false,
        error: 'API Key pentru OpenAI nu este configurat. Verifică configurarea în apiConfig.ts'
      };
    }

    try {
      console.log('OpenAI: Sending request to ChatGPT...');
      console.log('OpenAI: Using model:', API_CONFIG.OPENAI_MODEL);
      
      const client = this.getClient();
      
      const completion = await client.chat.completions.create({
        model: API_CONFIG.OPENAI_MODEL,
        messages: [
          {
            role: 'system',
            content: SYSTEM_PROMPT_ONLINE
          },
          {
            role: 'user',
            content: userQuestion
          }
        ],
        max_tokens: API_CONFIG.MAX_TOKENS,
        temperature: API_CONFIG.TEMPERATURE,
        top_p: 1,
        frequency_penalty: 0,
        presence_penalty: 0,
      });

      if (!completion.choices || completion.choices.length === 0) {
        return {
          success: false,
          error: 'Nu am primit un răspuns valid de la ChatGPT.'
        };
      }

      const assistantMessage = completion.choices[0].message?.content;
      
      if (!assistantMessage) {
        return {
          success: false,
          error: 'Răspunsul de la ChatGPT este gol.'
        };
      }

      console.log('OpenAI: Response received successfully');
      console.log('OpenAI: Usage:', completion.usage);
      
      return {
        success: true,
        message: assistantMessage.trim(),
        usage: completion.usage ? {
          prompt_tokens: completion.usage.prompt_tokens,
          completion_tokens: completion.usage.completion_tokens,
          total_tokens: completion.usage.total_tokens
        } : undefined
      };

    } catch (error: any) {
      console.error('OpenAI Service Error:', error);
      
      // Gestionează diferite tipuri de erori OpenAI
      if (error.status === 401) {
        return {
          success: false,
          error: 'API Key invalid sau expirat. Verifică configurarea.'
        };
      } else if (error.status === 429) {
        return {
          success: false,
          error: 'Prea multe cereri. Încearcă din nou în câteva minute.'
        };
      } else if (error.status === 500) {
        return {
          success: false,
          error: 'Eroare server OpenAI. Încearcă din nou mai târziu.'
        };
      } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
        return {
          success: false,
          error: 'Eroare de conexiune. Verifică internetul și încearcă din nou.'
        };
      } else if (error.name === 'AbortError' || error.code === 'ETIMEDOUT') {
        return {
          success: false,
          error: 'Cererea a expirat. Verifică conexiunea la internet.'
        };
      }
      
      return {
        success: false,
        error: `Eroare neașteptată: ${error.message || 'Încearcă din nou.'}`
      };
    }
  }

  /**
   * Testează conexiunea cu API-ul OpenAI
   */
  static async testConnection(): Promise<OpenAIResponse> {
    console.log('OpenAI: Testing connection...');
    return this.askChatGPT('Salut! Poți să îmi confirmi că funcționezi corect? Răspunde scurt în română.');
  }

  /**
   * Resetează clientul OpenAI (util pentru debugging)
   */
  static resetClient(): void {
    this.openaiClient = null;
    console.log('OpenAI: Client reset');
  }
}