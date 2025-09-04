import React, { createContext, useContext, useState, useCallback } from 'react';
import { BearReport, BearReportFormData, BearReportWithUserInfo, ReportStatus } from '../types/report';
import { LocationCoordinates } from '../types/location';
import { ReportService } from '../services/reportService';
import { useAuth } from './AuthContext';
import { useProfile } from './ProfileContext';
import { DateFilterType } from '../utils/dateUtils';

interface ReportContextType {
  // Starea rapoartelor
  userReports: BearReport[];
  allReports: BearReportWithUserInfo[];
  loading: boolean;
  error: string | null;
  
  // Funcții pentru gestionarea rapoartelor
  createBearReport: (coordinates: LocationCoordinates, reportData: BearReportFormData) => Promise<{ success: boolean; error?: string }>;
  getUserReports: () => Promise<void>;
  getAllReports: () => Promise<void>;
  updateBearReport: (reportId: string, updates: Partial<BearReportFormData>) => Promise<{ success: boolean; error?: string }>;
  updateReportStatus: (reportId: string, newStatus: ReportStatus) => Promise<{ success: boolean; error?: string }>;
  deleteBearReport: (reportId: string) => Promise<{ success: boolean; error?: string }>;
  getNearbyReports: (coordinates: LocationCoordinates, radiusKm?: number) => Promise<BearReport[]>;
  getNearbyReportsWithDateFilter: (coordinates: LocationCoordinates, radiusKm?: number, dateFilter?: DateFilterType) => Promise<BearReport[]>;
  getAllReportsWithDateFilter: (dateFilter?: DateFilterType) => Promise<void>;
  
  // Utilități
  clearError: () => void;
  refreshReports: () => Promise<void>;
}

const ReportContext = createContext<ReportContextType | undefined>(undefined);

export const useReportContext = () => {
  const context = useContext(ReportContext);
  if (!context) {
    throw new Error('useReportContext must be used within a ReportProvider');
  }
  return context;
};

export const ReportProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userReports, setUserReports] = useState<BearReport[]>([]);
  const [allReports, setAllReports] = useState<BearReportWithUserInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { user } = useAuth();
  const { profile } = useProfile();

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const createBearReport = useCallback(async (
    coordinates: LocationCoordinates,
    reportData: BearReportFormData
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user?.id || !profile) {
      return { success: false, error: 'Utilizator neautentificat sau profil lipsă' };
    }

    setLoading(true);
    setError(null);

    try {
      const userInfo = {
        full_name: profile.full_name,
        phone: profile.phone,
        blood_type: profile.blood_type,
      };

      const { data, error } = await ReportService.createBearReport(
        user.id,
        coordinates,
        userInfo,
        reportData
      );

      if (error) {
        const errorMessage = error.message || 'Eroare la crearea raportului';
        setError(errorMessage);
        return { success: false, error: errorMessage };
      }

      if (data) {
        // Adăugăm noul raport la lista utilizatorului
        setUserReports(prev => [data, ...prev]);
      }

      return { success: true };
    } catch (error) {
      const errorMessage = 'Eroare neașteptată la crearea raportului';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [user?.id, profile]);

  const getUserReports = useCallback(async (): Promise<void> => {
    if (!user?.id) {
      setError('Utilizator neautentificat');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error } = await ReportService.getUserReports(user.id);

      if (error) {
        const errorMessage = error.message || 'Eroare la obținerea rapoartelor';
        setError(errorMessage);
        return;
      }

      setUserReports(data || []);
    } catch (error) {
      setError('Eroare neașteptată la obținerea rapoartelor');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const getAllReports = useCallback(async (): Promise<void> => {
    if (!user?.id) {
      setError('Utilizator neautentificat');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error } = await ReportService.getAllReports(user.id);

      if (error) {
        const errorMessage = error.message || 'Eroare la obținerea tuturor rapoartelor';
        setError(errorMessage);
        return;
      }

      setAllReports(data || []);
    } catch (error) {
      setError('Eroare neașteptată la obținerea tuturor rapoartelor');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const updateBearReport = useCallback(async (
    reportId: string,
    updates: Partial<BearReportFormData>
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user?.id) {
      return { success: false, error: 'Utilizator neautentificat' };
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error } = await ReportService.updateBearReport(reportId, user.id, updates);

      if (error) {
        const errorMessage = error.message || 'Eroare la actualizarea raportului';
        setError(errorMessage);
        return { success: false, error: errorMessage };
      }

      if (data) {
        // Actualizăm raportul în lista utilizatorului
        setUserReports(prev => prev.map(report => 
          report.id === reportId ? data : report
        ));
      }

      return { success: true };
    } catch (error) {
      const errorMessage = 'Eroare neașteptată la actualizarea raportului';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const deleteBearReport = useCallback(async (
    reportId: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user?.id) {
      return { success: false, error: 'Utilizator neautentificat' };
    }

    setLoading(true);
    setError(null);

    try {
      const { success, error } = await ReportService.deleteBearReport(reportId, user.id);

      if (!success) {
        const errorMessage = error?.message || 'Eroare la ștergerea raportului';
        setError(errorMessage);
        return { success: false, error: errorMessage };
      }

      // Eliminăm raportul din lista utilizatorului
      setUserReports(prev => prev.filter(report => report.id !== reportId));

      return { success: true };
    } catch (error) {
      const errorMessage = 'Eroare neașteptată la ștergerea raportului';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const getNearbyReports = useCallback(async (
    coordinates: LocationCoordinates,
    radiusKm: number = 10
  ): Promise<BearReport[]> => {
    try {
      const { data, error } = await ReportService.getNearbyReports(coordinates, radiusKm);

      if (error) {
        console.error('Error getting nearby reports:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Unexpected error getting nearby reports:', error);
      return [];
    }
  }, []);

  const getNearbyReportsWithDateFilter = useCallback(async (
    coordinates: LocationCoordinates,
    radiusKm: number = 10,
    dateFilter: DateFilterType = 'all'
  ): Promise<BearReport[]> => {
    try {
      const { data, error } = await ReportService.getNearbyReportsWithDateFilter(coordinates, radiusKm, dateFilter);

      if (error) {
        console.error('Error getting nearby reports with date filter:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Unexpected error getting nearby reports with date filter:', error);
      return [];
    }
  }, []);

  const getAllReportsWithDateFilter = useCallback(async (dateFilter: DateFilterType = 'all'): Promise<void> => {
    if (!user?.id) {
      setError('Utilizator neautentificat');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error } = await ReportService.getAllReportsWithDateFilter(user.id, dateFilter);

      if (error) {
        const errorMessage = error.message || 'Eroare la obținerea tuturor rapoartelor cu filtru de dată';
        setError(errorMessage);
        return;
      }

      setAllReports(data || []);
    } catch (error) {
      setError('Eroare neașteptată la obținerea tuturor rapoartelor cu filtru de dată');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const updateReportStatus = useCallback(async (
    reportId: string,
    newStatus: ReportStatus
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user?.id) {
      return { success: false, error: 'Utilizator neautentificat' };
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error } = await ReportService.updateReportStatus(
        reportId,
        newStatus,
        user.id
      );

      if (error) {
        const errorMessage = error.message || 'Eroare la actualizarea statusului raportului';
        setError(errorMessage);
        return { success: false, error: errorMessage };
      }

      if (data) {
        // Actualizăm raportul în lista de rapoarte ale utilizatorului
        setUserReports(prev => 
          prev.map(report => 
            report.id === reportId 
              ? { ...report, status: newStatus }
              : report
          )
        );

        // Actualizăm raportul în lista tuturor rapoartelor
        setAllReports(prev => 
          prev.map(report => 
            report.id === reportId 
              ? { ...report, status: newStatus }
              : report
          )
        );
      }

      return { success: true };
    } catch (error) {
      const errorMessage = 'Eroare neașteptată la actualizarea statusului raportului';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const refreshReports = useCallback(async (): Promise<void> => {
    await getUserReports();
  }, [getUserReports]);

  const value: ReportContextType = {
    userReports,
    allReports,
    loading,
    error,
    createBearReport,
    getUserReports,
    getAllReports,
    updateBearReport,
    updateReportStatus,
    deleteBearReport,
    getNearbyReports,
    getNearbyReportsWithDateFilter,
    getAllReportsWithDateFilter,
    clearError,
    refreshReports,
  };

  return (
    <ReportContext.Provider value={value}>
      {children}
    </ReportContext.Provider>
  );
};