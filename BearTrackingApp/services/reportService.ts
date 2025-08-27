import { supabase } from '../lib/supabase';
import { BearReport, BearReportFormData, BearReportWithUserInfo } from '../types/report';
import { LocationCoordinates } from '../types/location';
import { DateFilterType, DateUtils } from '../utils/dateUtils';

export class ReportService {
  /**
   * Creează un raport nou de observare a ursului
   */
  static async createBearReport(
    userId: string,
    coordinates: LocationCoordinates,
    userInfo: {
      full_name: string;
      phone: string;
      blood_type?: string;
    },
    reportData: BearReportFormData
  ): Promise<{ data: BearReport | null; error: any }> {
    try {
      console.log('Creating bear report for userId:', userId);
      console.log('Coordinates:', coordinates);
      console.log('User info:', userInfo);
      console.log('Report data:', reportData);
      
      // Validăm că utilizatorul este autentificat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== userId) {
        console.log('Authentication validation failed in createBearReport');
        return { data: null, error: { message: 'Utilizator neautentificat sau ID invalid' } };
      }
      
      const reportPayload = {
        user_id: userId,
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        user_name: userInfo.full_name,
        phone_number: userInfo.phone,
        blood_type: userInfo.blood_type || null,
        observed_behavior: reportData.observed_behavior || null,
        report_time: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('bear_reports')
        .insert(reportPayload)
        .select('*')
        .single();
      
      if (error) {
        console.error('Supabase error creating bear report:', error);
        return { data: null, error };
      }
      
      console.log('Bear report created successfully:', data);
      return { data, error: null };
    } catch (error) {
      console.error('Error in createBearReport:', error);
      return { data: null, error: { message: 'Eroare neașteptată la crearea raportului' } };
    }
  }

  /**
   * Obține toate rapoartele utilizatorului curent
   */
  static async getUserReports(userId: string): Promise<{ data: BearReport[] | null; error: any }> {
    try {
      console.log('Getting reports for userId:', userId);
      
      // Validăm că utilizatorul este autentificat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== userId) {
        console.log('Authentication validation failed in getUserReports');
        return { data: null, error: { message: 'Utilizator neautentificat sau ID invalid' } };
      }

      const { data, error } = await supabase
        .from('bear_reports')
        .select('*')
        .eq('user_id', userId)
        .order('report_time', { ascending: false });
      
      if (error) {
        console.error('Supabase error getting user reports:', error);
        return { data: null, error };
      }
      
      console.log('User reports retrieved successfully:', data?.length || 0, 'reports');
      return { data, error: null };
    } catch (error) {
      console.error('Error in getUserReports:', error);
      return { data: null, error: { message: 'Eroare neașteptată la obținerea rapoartelor' } };
    }
  }

  /**
   * Obține toate rapoartele (doar pentru admini)
   */
  static async getAllReports(requestingUserId: string): Promise<{ data: BearReportWithUserInfo[] | null; error: any }> {
    try {
      console.log('Getting all reports for admin userId:', requestingUserId);
      
      // Validăm că utilizatorul este autentificat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== requestingUserId) {
        console.log('Authentication validation failed in getAllReports');
        return { data: null, error: { message: 'Utilizator neautentificat sau ID invalid' } };
      }

      // Verificăm că utilizatorul are rol de admin sau superadmin
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', requestingUserId)
        .single();

      if (!profile || !['admin', 'superadmin'].includes(profile.role)) {
        console.log('User does not have admin privileges');
        return { data: null, error: { message: 'Nu aveți permisiunea să accesați toate rapoartele' } };
      }

      const { data, error } = await supabase
        .from('bear_reports')
        .select(`
          *,
          profiles!bear_reports_user_id_fkey (
            full_name,
            phone,
            blood_type
          )
        `)
        .order('report_time', { ascending: false });
      
      if (error) {
        console.error('Supabase error getting all reports:', error);
        return { data: null, error };
      }
      
      // Transformăm datele pentru a include informațiile utilizatorului
      const reportsWithUserInfo = data?.map(report => ({
        ...report,
        user_full_name: report.profiles?.full_name || report.user_name,
        user_phone: report.profiles?.phone || report.phone_number,
        user_blood_type: report.profiles?.blood_type || report.blood_type || '',
      })) || [];
      
      console.log('All reports retrieved successfully:', reportsWithUserInfo.length, 'reports');
      return { data: reportsWithUserInfo, error: null };
    } catch (error) {
      console.error('Error in getAllReports:', error);
      return { data: null, error: { message: 'Eroare neașteptată la obținerea tuturor rapoartelor' } };
    }
  }

  /**
   * Actualizează un raport existent
   */
  static async updateBearReport(
    reportId: string,
    userId: string,
    updates: Partial<BearReportFormData>
  ): Promise<{ data: BearReport | null; error: any }> {
    try {
      console.log('Updating bear report:', reportId, 'for userId:', userId);
      
      // Validăm că utilizatorul este autentificat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== userId) {
        console.log('Authentication validation failed in updateBearReport');
        return { data: null, error: { message: 'Utilizator neautentificat sau ID invalid' } };
      }

      const { data, error } = await supabase
        .from('bear_reports')
        .update(updates)
        .eq('id', reportId)
        .eq('user_id', userId) // Asigurăm că utilizatorul poate actualiza doar propriile rapoarte
        .select('*')
        .single();
      
      if (error) {
        console.error('Supabase error updating bear report:', error);
        return { data: null, error };
      }
      
      console.log('Bear report updated successfully:', data);
      return { data, error: null };
    } catch (error) {
      console.error('Error in updateBearReport:', error);
      return { data: null, error: { message: 'Eroare neașteptată la actualizarea raportului' } };
    }
  }

  /**
   * Șterge un raport
   */
  static async deleteBearReport(
    reportId: string,
    userId: string
  ): Promise<{ success: boolean; error: any }> {
    try {
      console.log('Deleting bear report:', reportId, 'for userId:', userId);
      
      // Validăm că utilizatorul este autentificat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== userId) {
        console.log('Authentication validation failed in deleteBearReport');
        return { success: false, error: { message: 'Utilizator neautentificat sau ID invalid' } };
      }

      const { error } = await supabase
        .from('bear_reports')
        .delete()
        .eq('id', reportId)
        .eq('user_id', userId); // Asigurăm că utilizatorul poate șterge doar propriile rapoarte
      
      if (error) {
        console.error('Supabase error deleting bear report:', error);
        return { success: false, error };
      }
      
      console.log('Bear report deleted successfully');
      return { success: true, error: null };
    } catch (error) {
      console.error('Error in deleteBearReport:', error);
      return { success: false, error: { message: 'Eroare neașteptată la ștergerea raportului' } };
    }
  }

  /**
   * Obține rapoartele din proximitatea unei locații
   */
  static async getNearbyReports(
    coordinates: LocationCoordinates,
    radiusKm: number = 10
  ): Promise<{ data: BearReport[] | null; error: any }> {
    try {
      console.log('Getting nearby reports for coordinates:', coordinates, 'within radius:', radiusKm, 'km');
      
      // Calculăm aproximativ delta-urile pentru latitudine și longitudine
      // 1 grad latitudine ≈ 111 km
      // 1 grad longitudine ≈ 111 km * cos(latitudine)
      const latDelta = radiusKm / 111;
      const lonDelta = radiusKm / (111 * Math.cos(coordinates.latitude * Math.PI / 180));

      const { data, error } = await supabase
        .from('bear_reports')
        .select('*')
        .gte('latitude', coordinates.latitude - latDelta)
        .lte('latitude', coordinates.latitude + latDelta)
        .gte('longitude', coordinates.longitude - lonDelta)
        .lte('longitude', coordinates.longitude + lonDelta)
        .order('report_time', { ascending: false });
      
      if (error) {
        console.error('Supabase error getting nearby reports:', error);
        return { data: null, error };
      }
      
      console.log('Nearby reports retrieved successfully:', data?.length || 0, 'reports');
      return { data, error: null };
    } catch (error) {
      console.error('Error in getNearbyReports:', error);
      return { data: null, error: { message: 'Eroare neașteptată la obținerea rapoartelor din apropiere' } };
    }
  }

  /**
   * Obține rapoartele din proximitatea unei locații cu filtrare după dată
   */
  static async getNearbyReportsWithDateFilter(
    coordinates: LocationCoordinates,
    radiusKm: number = 10,
    dateFilter: DateFilterType = 'all'
  ): Promise<{ data: BearReport[] | null; error: any }> {
    try {
      console.log('Getting nearby reports with date filter:', dateFilter, 'for coordinates:', coordinates, 'within radius:', radiusKm, 'km');
      
      // Calculăm aproximativ delta-urile pentru latitudine și longitudine
      const latDelta = radiusKm / 111;
      const lonDelta = radiusKm / (111 * Math.cos(coordinates.latitude * Math.PI / 180));

      let query = supabase
        .from('bear_reports')
        .select('*')
        .gte('latitude', coordinates.latitude - latDelta)
        .lte('latitude', coordinates.latitude + latDelta)
        .gte('longitude', coordinates.longitude - lonDelta)
        .lte('longitude', coordinates.longitude + lonDelta);

      // Aplicăm filtrul de dată dacă nu este 'all'
      if (dateFilter !== 'all') {
        const dateRange = DateUtils.getDateRangeForFilter(dateFilter);
        if (dateRange) {
          query = query
            .gte('report_time', dateRange.start.toISOString())
            .lte('report_time', dateRange.end.toISOString());
        }
      }

      const { data, error } = await query.order('report_time', { ascending: false });
      
      if (error) {
        console.error('Supabase error getting nearby reports with date filter:', error);
        return { data: null, error };
      }
      
      console.log('Nearby reports with date filter retrieved successfully:', data?.length || 0, 'reports');
      return { data, error: null };
    } catch (error) {
      console.error('Error in getNearbyReportsWithDateFilter:', error);
      return { data: null, error: { message: 'Eroare neașteptată la obținerea rapoartelor din apropiere cu filtru de dată' } };
    }
  }

  /**
   * Obține toate rapoartele cu filtrare după dată (pentru admini)
   */
  static async getAllReportsWithDateFilter(
    requestingUserId: string,
    dateFilter: DateFilterType = 'all'
  ): Promise<{ data: BearReportWithUserInfo[] | null; error: any }> {
    try {
      console.log('Getting all reports with date filter:', dateFilter, 'for admin userId:', requestingUserId);
      
      // Validăm că utilizatorul este autentificat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== requestingUserId) {
        console.log('Authentication validation failed in getAllReportsWithDateFilter');
        return { data: null, error: { message: 'Utilizator neautentificat sau ID invalid' } };
      }

      // Verificăm că utilizatorul are rol de admin sau superadmin
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', requestingUserId)
        .single();

      if (!profile || !['admin', 'superadmin'].includes(profile.role)) {
        console.log('User does not have admin privileges');
        return { data: null, error: { message: 'Nu aveți permisiunea să accesați toate rapoartele' } };
      }

      let query = supabase
        .from('bear_reports')
        .select(`
          *,
          profiles!bear_reports_user_id_fkey (
            full_name,
            phone,
            blood_type
          )
        `);

      // Aplicăm filtrul de dată dacă nu este 'all'
      if (dateFilter !== 'all') {
        const dateRange = DateUtils.getDateRangeForFilter(dateFilter);
        if (dateRange) {
          query = query
            .gte('report_time', dateRange.start.toISOString())
            .lte('report_time', dateRange.end.toISOString());
        }
      }

      const { data, error } = await query.order('report_time', { ascending: false });
      
      if (error) {
        console.error('Supabase error getting all reports with date filter:', error);
        return { data: null, error };
      }
      
      // Transformăm datele pentru a include informațiile utilizatorului
      const reportsWithUserInfo = data?.map(report => ({
        ...report,
        user_full_name: report.profiles?.full_name || report.user_name,
        user_phone: report.profiles?.phone || report.phone_number,
        user_blood_type: report.profiles?.blood_type || report.blood_type || '',
      })) || [];
      
      console.log('All reports with date filter retrieved successfully:', reportsWithUserInfo.length, 'reports');
      return { data: reportsWithUserInfo, error: null };
    } catch (error) {
      console.error('Error in getAllReportsWithDateFilter:', error);
      return { data: null, error: { message: 'Eroare neașteptată la obținerea tuturor rapoartelor cu filtru de dată' } };
    }
  }
}