import * as SMS from 'expo-sms';
import { LocationCoordinates } from '../types/location';
import { BearReportFormData } from '../types/report';

/**
 * Serviciu fallback pentru trimiterea rapoartelor prin SMS
 * când conexiunea la internet nu este disponibilă
 */
export class SMSServiceFallback {
  // Numărul de telefon pentru rapoartele de urgență
  private static readonly EMERGENCY_PHONE = '0750413032';

  /**
   * Verifică dacă SMS-ul este disponibil pe dispozitiv
   */
  static async isSMSAvailable(): Promise<boolean> {
    try {
      return await SMS.isAvailableAsync();
    } catch (error) {
      console.error('Error checking SMS availability:', error);
      return false;
    }
  }

  /**
   * Formatează mesajul SMS pentru raportul de urs
   */
  private static formatSMSMessage(
    coordinates: LocationCoordinates,
    reportData: BearReportFormData,
    userInfo: {
      full_name: string;
      phone: string;
      blood_type?: string;
    }
  ): string {
    const timestamp = new Date().toLocaleString('ro-RO', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });

    let message = `🐻 RAPORT URS - URGENȚĂ\n\n`;
    message += `📅 Data: ${timestamp}\n`;
    message += `📍 Locația: ${coordinates.latitude.toFixed(6)}, ${coordinates.longitude.toFixed(6)}\n`;
    message += `🔗 Maps: https://maps.google.com/?q=${coordinates.latitude},${coordinates.longitude}\n\n`;
    
    message += `👤 Raportant:\n`;
    message += `Nume: ${userInfo.full_name}\n`;
    message += `Telefon: ${userInfo.phone}\n`;
    if (userInfo.blood_type) {
      message += `Grupa sanguină: ${userInfo.blood_type}\n`;
    }
    
    if (reportData.observed_behavior) {
      message += `\n🐻 Comportament observat:\n${reportData.observed_behavior}\n`;
    }
    
    message += `\n⚠️ Mesaj trimis automat din aplicația BearTracker (fără internet)`;
    
    return message;
  }

  /**
   * Trimite raportul prin SMS
   */
  static async sendBearReportSMS(
    coordinates: LocationCoordinates,
    reportData: BearReportFormData,
    userInfo: {
      full_name: string;
      phone: string;
      blood_type?: string;
    }
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Verifică dacă SMS-ul este disponibil
      const isAvailable = await this.isSMSAvailable();
      if (!isAvailable) {
        return {
          success: false,
          error: 'SMS-ul nu este disponibil pe acest dispozitiv'
        };
      }

      // Formatează mesajul
      const message = this.formatSMSMessage(coordinates, reportData, userInfo);

      // Verifică lungimea mesajului (SMS standard = 160 caractere, dar permitem mesaje mai lungi)
      if (message.length > 1600) { // Limită rezonabilă pentru mesaje multiple
        return {
          success: false,
          error: 'Mesajul este prea lung pentru a fi trimis prin SMS'
        };
      }

      // Trimite SMS-ul
      const result = await SMS.sendSMSAsync(
        [this.EMERGENCY_PHONE],
        message
      );

      // Verifică rezultatul
      if (result.result === 'sent') {
        console.log('SMS sent successfully to', this.EMERGENCY_PHONE);
        return { success: true };
      } else if (result.result === 'cancelled') {
        return {
          success: false,
          error: 'Trimiterea SMS-ului a fost anulată de utilizator'
        };
      } else {
        return {
          success: false,
          error: 'SMS-ul nu a putut fi trimis. Verifică setările dispozitivului.'
        };
      }

    } catch (error) {
      console.error('Error sending SMS:', error);
      return {
        success: false,
        error: 'Eroare neașteptată la trimiterea SMS-ului'
      };
    }
  }

  /**
   * Creează un mesaj SMS simplificat pentru situații de urgență extremă
   */
  static async sendEmergencySMS(
    coordinates: LocationCoordinates,
    userInfo: {
      full_name: string;
      phone: string;
    }
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const isAvailable = await this.isSMSAvailable();
      if (!isAvailable) {
        return {
          success: false,
          error: 'SMS-ul nu este disponibil pe acest dispozitiv'
        };
      }

      const timestamp = new Date().toLocaleString('ro-RO', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });

      const message = `🚨 URGENȚĂ URS!\n` +
        `${timestamp} - ${userInfo.full_name} (${userInfo.phone})\n` +
        `Locația: ${coordinates.latitude.toFixed(6)}, ${coordinates.longitude.toFixed(6)}\n` +
        `Maps: https://maps.google.com/?q=${coordinates.latitude},${coordinates.longitude}\n` +
        `BearTracker App`;

      const result = await SMS.sendSMSAsync([this.EMERGENCY_PHONE], message);

      if (result.result === 'sent') {
        return { success: true };
      } else if (result.result === 'cancelled') {
        return {
          success: false,
          error: 'Trimiterea SMS-ului de urgență a fost anulată'
        };
      } else {
        return {
          success: false,
          error: 'SMS-ul de urgență nu a putut fi trimis'
        };
      }

    } catch (error) {
      console.error('Error sending emergency SMS:', error);
      return {
        success: false,
        error: 'Eroare neașteptată la trimiterea SMS-ului de urgență'
      };
    }
  }

  /**
   * Obține numărul de telefon pentru rapoarte
   */
  static getEmergencyPhoneNumber(): string {
    return this.EMERGENCY_PHONE;
  }

  /**
   * Generează preview-ul mesajului SMS pentru afișare în UI
   */
  static generateSMSPreview(
    coordinates: LocationCoordinates,
    reportData: BearReportFormData,
    userInfo: {
      full_name: string;
      phone: string;
      blood_type?: string;
    }
  ): string {
    return this.formatSMSMessage(coordinates, reportData, userInfo);
  }
}