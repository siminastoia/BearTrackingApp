import { LocationCoordinates } from '../types/location';
import { BearReportFormData } from '../types/report';
import { ReportService } from './reportService';
import { SMSServiceFallback } from './smsServiceFallback';
import { NetworkUtils } from '../utils/networkUtils';

export type ReportMode = 'online' | 'offline' | 'auto';

export interface ReportResult {
  success: boolean;
  mode: 'online' | 'offline';
  error?: string;
  message?: string;
}

/**
 * Serviciu hibrid pentru raportarea ursilor cu suport online și offline
 */
export class HybridReportService {
  /**
   * Trimite un raport de urs folosind modul specificat sau automat
   */
  static async submitBearReport(
    userId: string,
    coordinates: LocationCoordinates,
    userInfo: {
      full_name: string;
      phone: string;
      blood_type?: string;
    },
    reportData: BearReportFormData,
    mode: ReportMode = 'auto'
  ): Promise<ReportResult> {
    console.log('HybridReportService: Submitting bear report with mode:', mode);

    try {
      // Determină modul de trimitere
      let actualMode: 'online' | 'offline';
      
      if (mode === 'auto') {
        // Verifică conectivitatea
        const hasInternet = await NetworkUtils.hasInternetConnection();
        actualMode = hasInternet ? 'online' : 'offline';
        console.log('Auto mode selected:', actualMode, 'based on connectivity:', hasInternet);
      } else {
        actualMode = mode;
      }

      // Încearcă trimiterea online
      if (actualMode === 'online') {
        const onlineResult = await this.submitOnlineReport(
          userId,
          coordinates,
          userInfo,
          reportData
        );

        if (onlineResult.success) {
          return {
            success: true,
            mode: 'online',
            message: 'Raportul a fost trimis cu succes online și va fi procesat de autoritățile competente.'
          };
        } else {
          // Dacă trimiterea online eșuează și suntem în modul auto, încercăm offline
          if (mode === 'auto') {
            console.log('Online submission failed, falling back to SMS');
            return await this.submitOfflineReport(coordinates, userInfo, reportData);
          } else {
            return {
              success: false,
              mode: 'online',
              error: onlineResult.error || 'Eroare la trimiterea online'
            };
          }
        }
      } else {
        // Trimitere offline prin SMS
        return await this.submitOfflineReport(coordinates, userInfo, reportData);
      }

    } catch (error) {
      console.error('Error in HybridReportService.submitBearReport:', error);
      
      // În caz de eroare, încearcă SMS-ul ca ultimă opțiune
      if (mode === 'auto') {
        console.log('Unexpected error, attempting SMS fallback');
        return await this.submitOfflineReport(coordinates, userInfo, reportData);
      }
      
      return {
        success: false,
        mode: mode === 'offline' ? 'offline' : 'online',
        error: 'Eroare neașteptată la trimiterea raportului'
      };
    }
  }

  /**
   * Trimite raportul online prin Supabase
   */
  private static async submitOnlineReport(
    userId: string,
    coordinates: LocationCoordinates,
    userInfo: {
      full_name: string;
      phone: string;
      blood_type?: string;
    },
    reportData: BearReportFormData
  ): Promise<{ success: boolean; error?: string }> {
    try {
      console.log('Attempting online report submission');
      
      // Verifică din nou conectivitatea înainte de trimitere
      const hasInternet = await NetworkUtils.hasInternetConnection();
      if (!hasInternet) {
        return {
          success: false,
          error: 'Nu există conexiune la internet'
        };
      }

      // Folosește serviciul existent pentru trimiterea online
      const result = await ReportService.createBearReport(
        userId,
        coordinates,
        userInfo,
        reportData
      );

      if (result.error) {
        console.error('Online submission failed:', result.error);
        return {
          success: false,
          error: result.error.message || 'Eroare la trimiterea online'
        };
      }

      console.log('Online submission successful');
      return { success: true };

    } catch (error) {
      console.error('Error in online submission:', error);
      return {
        success: false,
        error: 'Eroare de conectivitate sau server'
      };
    }
  }

  /**
   * Trimite raportul offline prin SMS
   */
  private static async submitOfflineReport(
    coordinates: LocationCoordinates,
    userInfo: {
      full_name: string;
      phone: string;
      blood_type?: string;
    },
    reportData: BearReportFormData
  ): Promise<ReportResult> {
    try {
      console.log('Attempting offline report submission via SMS');

      const smsResult = await SMSServiceFallback.sendBearReportSMS(
        coordinates,
        reportData,
        userInfo
      );

      if (smsResult.success) {
        return {
          success: true,
          mode: 'offline',
          message: `Raportul a fost trimis prin SMS la numărul de urgență ${SMSServiceFallback.getEmergencyPhoneNumber()}. Autoritățile vor fi notificate.`
        };
      } else {
        return {
          success: false,
          mode: 'offline',
          error: smsResult.error || 'Eroare la trimiterea SMS-ului'
        };
      }

    } catch (error) {
      console.error('Error in offline submission:', error);
      return {
        success: false,
        mode: 'offline',
        error: 'Eroare neașteptată la trimiterea prin SMS'
      };
    }
  }

  /**
   * Trimite un SMS de urgență simplificat
   */
  static async sendEmergencyAlert(
    coordinates: LocationCoordinates,
    userInfo: {
      full_name: string;
      phone: string;
    }
  ): Promise<ReportResult> {
    try {
      console.log('Sending emergency SMS alert');

      const result = await SMSServiceFallback.sendEmergencySMS(coordinates, userInfo);

      if (result.success) {
        return {
          success: true,
          mode: 'offline',
          message: `Alertă de urgență trimisă prin SMS la ${SMSServiceFallback.getEmergencyPhoneNumber()}.`
        };
      } else {
        return {
          success: false,
          mode: 'offline',
          error: result.error || 'Eroare la trimiterea alertei de urgență'
        };
      }

    } catch (error) {
      console.error('Error sending emergency alert:', error);
      return {
        success: false,
        mode: 'offline',
        error: 'Eroare neașteptată la trimiterea alertei de urgență'
      };
    }
  }

  /**
   * Verifică disponibilitatea modurilor de trimitere
   */
  static async checkAvailability(): Promise<{
    online: boolean;
    offline: boolean;
    recommendedMode: ReportMode;
  }> {
    try {
      const [hasInternet, hasSMS] = await Promise.all([
        NetworkUtils.hasInternetConnection(),
        SMSServiceFallback.isSMSAvailable()
      ]);

      let recommendedMode: ReportMode = 'auto';
      
      if (hasInternet && hasSMS) {
        recommendedMode = 'auto'; // Preferă online cu fallback la SMS
      } else if (hasInternet) {
        recommendedMode = 'online';
      } else if (hasSMS) {
        recommendedMode = 'offline';
      }

      return {
        online: hasInternet,
        offline: hasSMS,
        recommendedMode
      };

    } catch (error) {
      console.error('Error checking availability:', error);
      return {
        online: false,
        offline: false,
        recommendedMode: 'auto'
      };
    }
  }
}