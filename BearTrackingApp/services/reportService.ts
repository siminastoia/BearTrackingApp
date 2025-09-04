import { supabase } from '../lib/supabase';
import { BearReport, BearReportFormData, BearReportWithUserInfo, ReportStatus } from '../types/report';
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
   * Obține toate rapoartele (pentru toți utilizatorii autentificați)
   */
  static async getAllReports(requestingUserId: string): Promise<{ data: BearReportWithUserInfo[] | null; error: any }> {
    try {
      console.log('Getting all reports for userId:', requestingUserId);
      
      // Validăm că utilizatorul este autentificat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== requestingUserId) {
        console.log('Authentication validation failed in getAllReports');
        return { data: null, error: { message: 'Utilizator neautentificat sau ID invalid' } };
      }

      // Verificăm profilul utilizatorului și rolul pentru a determina nivelul de acces
      const { data: profile } = await supabase
        .from('profiles')
        .select('id, role')
        .eq('id', requestingUserId)
        .single();

      if (!profile) {
        console.log('User profile not found');
        return { data: null, error: { message: 'Profilul utilizatorului nu a fost găsit' } };
      }

      const isAuthority = profile.role === 'authority';
      console.log('User role:', profile.role, 'isAuthority:', isAuthority);

      // Try to get reports with profile data using foreign key relationship
      // Include personal data only for authority users
      const profileFields = isAuthority ? `
          profiles!bear_reports_user_id_fkey (
            full_name,
            phone,
            blood_type
          )` : '';
      
      let { data, error } = await supabase
        .from('bear_reports')
        .select(`*${profileFields}`)
        .order('report_time', { ascending: false });
      
      // If foreign key relationship fails, fall back to manual join
      if (error && error.code === 'PGRST200') {
        console.log('Foreign key relationship not found, using manual join approach');
        
        // Get all reports first
        const reportsResult = await supabase
          .from('bear_reports')
          .select('*')
          .order('report_time', { ascending: false });
          
        if (reportsResult.error) {
          console.error('Supabase error getting reports:', reportsResult.error);
          return { data: null, error: reportsResult.error };
        }
        
        // Get profiles data only if user is authority
        if (isAuthority) {
          const profilesResult = await supabase
            .from('profiles')
            .select('id, full_name, phone, blood_type');
            
          if (profilesResult.error) {
            console.error('Supabase error getting profiles:', profilesResult.error);
            return { data: null, error: profilesResult.error };
          }
          
          // Create a map of profiles by user_id for efficient lookup
          const profilesMap = new Map();
          profilesResult.data?.forEach(profile => {
            profilesMap.set(profile.id, profile);
          });
          
          // Manually join the data with profile information
          data = reportsResult.data?.map(report => ({
            ...report,
            profiles: profilesMap.get(report.user_id) || null
          })) || [];
        } else {
          // For basic users, return reports without profile data
          data = reportsResult.data?.map(report => ({
            ...report,
            profiles: null
          })) || [];
        }
        
        error = null;
      } else if (error) {
        console.error('Supabase error getting all reports:', error);
        return { data: null, error };
      }
      
      // Transformăm datele pentru a include informațiile utilizatorului
      // Pentru utilizatori basic, ascundem datele personale ale altor utilizatori, dar își văd propriile date
      const reportsWithUserInfo = data?.map((report: any) => {
        const isOwnReport = report.user_id === requestingUserId;
        return {
          ...report,
          user_full_name: isAuthority ? (report.profiles?.full_name || report.user_name) : 
                         isOwnReport ? (report.profiles?.full_name || report.user_name) : 'Utilizator anonim',
          user_phone: isAuthority ? (report.profiles?.phone || report.phone_number) : 
                     isOwnReport ? (report.profiles?.phone || report.phone_number) : 'Confidențial',
          user_blood_type: isAuthority ? (report.profiles?.blood_type || report.blood_type || '') : 
                          isOwnReport ? (report.profiles?.blood_type || report.blood_type || '') : 'Confidențial',
        };
      }) || [];
      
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
   * Obține toate rapoartele cu filtrare după dată (pentru toți utilizatorii autentificați)
   */
  static async getAllReportsWithDateFilter(
    requestingUserId: string,
    dateFilter: DateFilterType = 'all'
  ): Promise<{ data: BearReportWithUserInfo[] | null; error: any }> {
    try {
      console.log('Getting all reports with date filter:', dateFilter, 'for userId:', requestingUserId);
      
      // Validăm că utilizatorul este autentificat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== requestingUserId) {
        console.log('Authentication validation failed in getAllReportsWithDateFilter');
        return { data: null, error: { message: 'Utilizator neautentificat sau ID invalid' } };
      }

      // Verificăm profilul utilizatorului și rolul pentru a determina nivelul de acces
      const { data: profile } = await supabase
        .from('profiles')
        .select('id, role')
        .eq('id', requestingUserId)
        .single();

      if (!profile) {
        console.log('User profile not found');
        return { data: null, error: { message: 'Profilul utilizatorului nu a fost găsit' } };
      }

      const isAuthority = profile.role === 'authority';
      console.log('User role:', profile.role, 'isAuthority:', isAuthority);

      // Try to get reports with profile data using foreign key relationship
      // Include personal data only for authority users
      const profileFields = isAuthority ? `,
          profiles!bear_reports_user_id_fkey (
            full_name,
            phone,
            blood_type
          )` : '';
      
      let query = supabase
        .from('bear_reports')
        .select(`*${profileFields}`);

      // Aplicăm filtrul de dată dacă nu este 'all'
      if (dateFilter !== 'all') {
        const dateRange = DateUtils.getDateRangeForFilter(dateFilter);
        if (dateRange) {
          query = query
            .gte('report_time', dateRange.start.toISOString())
            .lte('report_time', dateRange.end.toISOString());
        }
      }

      let { data, error } = await query.order('report_time', { ascending: false });
      
      // If foreign key relationship fails, fall back to manual join
      if (error && error.code === 'PGRST200') {
        console.log('Foreign key relationship not found, using manual join approach for date filter');
        
        // Get all reports first with date filter
        let reportsQuery = supabase
          .from('bear_reports')
          .select('*');
          
        // Apply date filter if not 'all'
        if (dateFilter !== 'all') {
          const dateRange = DateUtils.getDateRangeForFilter(dateFilter);
          if (dateRange) {
            reportsQuery = reportsQuery
              .gte('report_time', dateRange.start.toISOString())
              .lte('report_time', dateRange.end.toISOString());
          }
        }
        
        const reportsResult = await reportsQuery.order('report_time', { ascending: false });
          
        if (reportsResult.error) {
          console.error('Supabase error getting reports with date filter:', reportsResult.error);
          return { data: null, error: reportsResult.error };
        }
        
        // Get profiles data only if user is authority
        if (isAuthority) {
          const profilesResult = await supabase
            .from('profiles')
            .select('id, full_name, phone, blood_type');
            
          if (profilesResult.error) {
            console.error('Supabase error getting profiles:', profilesResult.error);
            return { data: null, error: profilesResult.error };
          }
          
          // Create a map of profiles by user_id for efficient lookup
          const profilesMap = new Map();
          profilesResult.data?.forEach(profile => {
            profilesMap.set(profile.id, profile);
          });
          
          // Manually join the data with profile information
          data = reportsResult.data?.map(report => ({
            ...report,
            profiles: profilesMap.get(report.user_id) || null
          })) || [];
        } else {
          // For basic users, return reports without profile data
          data = reportsResult.data?.map(report => ({
            ...report,
            profiles: null
          })) || [];
        }
        
        error = null;
      } else if (error) {
        console.error('Supabase error getting all reports with date filter:', error);
        return { data: null, error };
      }
      
      // Transformăm datele pentru a include informațiile utilizatorului
      // Pentru utilizatori basic, ascundem datele personale ale altor utilizatori, dar își văd propriile date
      const reportsWithUserInfo = data?.map((report: any) => {
        const isOwnReport = report.user_id === requestingUserId;
        return {
          ...report,
          user_full_name: isAuthority ? (report.profiles?.full_name || report.user_name) : 
                         isOwnReport ? (report.profiles?.full_name || report.user_name) : 'Utilizator anonim',
          user_phone: isAuthority ? (report.profiles?.phone || report.phone_number) : 
                     isOwnReport ? (report.profiles?.phone || report.phone_number) : 'Confidențial',
          user_blood_type: isAuthority ? (report.profiles?.blood_type || report.blood_type || '') : 
                          isOwnReport ? (report.profiles?.blood_type || report.blood_type || '') : 'Confidențial',
        };
      }) || [];
      
      console.log('All reports with date filter retrieved successfully:', reportsWithUserInfo.length, 'reports');
      return { data: reportsWithUserInfo, error: null };
    } catch (error) {
      console.error('Error in getAllReportsWithDateFilter:', error);
      return { data: null, error: { message: 'Eroare neașteptată la obținerea tuturor rapoartelor cu filtru de dată' } };
    }
  }

  /**
   * Actualizează statusul unui raport (doar pentru utilizatori cu rol 'authority')
   */
  static async updateReportStatus(
    reportId: string,
    newStatus: ReportStatus,
    userId: string
  ): Promise<{ data: any | null; error: any }> {
    try {
      console.log('Updating report status:', reportId, 'to:', newStatus, 'by userId:', userId);
      
      // Validăm că utilizatorul este autentificat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== userId) {
        console.log('Authentication validation failed in updateReportStatus');
        return { data: null, error: { message: 'Utilizator neautentificat sau ID invalid' } };
      }

      // Verificăm că utilizatorul are rol de autoritate
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single();

      if (!profile || profile.role !== 'authority') {
        console.log('User does not have authority role');
        return { data: null, error: { message: 'Nu aveți permisiunea să modificați statusul rapoartelor' } };
      }

      const { data, error } = await supabase
        .from('bear_reports')
        .update({ status: newStatus })
        .eq('id', reportId)
        .select('*')
        .single();
      
      if (error) {
        console.error('Supabase error updating report status:', error);
        return { data: null, error };
      }
      
      console.log('Report status updated successfully:', data);
      return { data, error: null };
    } catch (error) {
      console.error('Error in updateReportStatus:', error);
      return { data: null, error: { message: 'Eroare neașteptată la actualizarea statusului raportului' } };
    }
  }
}