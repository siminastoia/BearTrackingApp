import { BloodType, BLOOD_TYPES, RequestAuthority, REQUEST_AUTHORITY_OPTIONS } from '../types/profile';

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export class ValidationUtils {
  /**
   * Validează formatul numărului de telefon
   * Acceptă formate: +40123456789, 0123456789, 123456789
   */
  static validatePhoneNumber(phone: string): ValidationResult {
    if (!phone || phone.trim().length === 0) {
      return { isValid: false, error: 'Numărul de telefon este obligatoriu' };
    }

    // Elimină spațiile și caracterele speciale pentru validare
    const cleanPhone = phone.replace(/[\s\-\(\)\.]/g, '');
    
    // Regex pentru numere de telefon românești (mai flexibil)
    const phoneRegex = /^(\+40|0040|40|0)?[7][0-9]{8}$/;
    
    if (!phoneRegex.test(cleanPhone)) {
      return { 
        isValid: false, 
        error: 'Formatul numărului de telefon nu este valid. Exemplu: 0712345678 sau +40712345678' 
      };
    }

    // Verifică lungimea după curățare
    const normalizedPhone = cleanPhone.replace(/^(\+40|0040|40)/, '0');
    if (normalizedPhone.length !== 10) {
      return { 
        isValid: false, 
        error: 'Numărul de telefon trebuie să aibă 10 cifre (format: 0712345678)' 
      };
    }

    return { isValid: true };
  }

  /**
   * Validează grupa sanguină
   */
  static validateBloodType(bloodType: string): ValidationResult {
    if (!bloodType || bloodType.trim().length === 0) {
      return { isValid: false, error: 'Grupa sanguină este obligatorie' };
    }

    if (!BLOOD_TYPES.includes(bloodType as BloodType)) {
      return { 
        isValid: false, 
        error: `Grupa sanguină trebuie să fie una dintre: ${BLOOD_TYPES.join(', ')}` 
      };
    }

    return { isValid: true };
  }

  /**
   * Validează numele complet
   */
  static validateFullName(fullName: string): ValidationResult {
    if (!fullName || fullName.trim().length === 0) {
      return { isValid: false, error: 'Numele complet este obligatoriu' };
    }

    if (fullName.trim().length < 2) {
      return { isValid: false, error: 'Numele trebuie să aibă cel puțin 2 caractere' };
    }

    if (fullName.trim().length > 100) {
      return { isValid: false, error: 'Numele nu poate depăși 100 de caractere' };
    }

    // Verifică dacă conține cel puțin două cuvinte (prenume și nume)
    const words = fullName.trim().split(/\s+/);
    if (words.length < 2) {
      return { isValid: false, error: 'Vă rugăm să introduceți prenumele și numele' };
    }

    return { isValid: true };
  }

  /**
   * Validează persoana de contact
   */
  static validateEmergencyContact(emergencyContact: string): ValidationResult {
    if (!emergencyContact || emergencyContact.trim().length === 0) {
      return { isValid: false, error: 'Persoana de contact este obligatorie' };
    }

    if (emergencyContact.trim().length < 2) {
      return { isValid: false, error: 'Numele persoanei de contact trebuie să aibă cel puțin 2 caractere' };
    }

    if (emergencyContact.trim().length > 100) {
      return { isValid: false, error: 'Numele persoanei de contact nu poate depăși 100 de caractere' };
    }

    return { isValid: true };
  }

  /**
   * Validează cererea de autoritate
   */
  static validateRequestAuthority(requestAuthority: string): ValidationResult {
    if (!requestAuthority || requestAuthority.trim().length === 0) {
      return { isValid: false, error: 'Cererea de autoritate este obligatorie' };
    }

    if (!REQUEST_AUTHORITY_OPTIONS.includes(requestAuthority as RequestAuthority)) {
      return { 
        isValid: false, 
        error: `Cererea de autoritate trebuie să fie una dintre: ${REQUEST_AUTHORITY_OPTIONS.join(', ')}` 
      };
    }

    return { isValid: true };
  }

  /**
   * Formatează numărul de telefon pentru afișare
   */
  static formatPhoneNumber(phone: string): string {
    if (!phone) return '';
    
    // Elimină toate caracterele non-numerice și +
    const cleanPhone = phone.replace(/[^\d+]/g, '');
    
    // Dacă începe cu +40, păstrează formatul internațional
    if (cleanPhone.startsWith('+40')) {
      const number = cleanPhone.substring(3);
      if (number.length === 9) {
        return `+40 ${number.substring(0, 3)} ${number.substring(3, 6)} ${number.substring(6)}`;
      }
    }
    
    // Dacă începe cu 0, formatează ca număr național
    if (cleanPhone.startsWith('0') && cleanPhone.length === 10) {
      return `${cleanPhone.substring(0, 4)} ${cleanPhone.substring(4, 7)} ${cleanPhone.substring(7)}`;
    }
    
    // Returnează numărul original dacă nu se potrivește cu formatele cunoscute
    return phone;
  }
}