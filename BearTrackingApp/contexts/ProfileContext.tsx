import React, { createContext, useContext, useEffect, useState } from 'react';
import {BloodType, Profile, ProfileFormData, UserRole} from '../types/profile';
import { ProfileService } from '../services/profileService';
import { useAuth } from './AuthContext';

interface ProfileContextType {
  profile: Profile | null;
  loading: boolean;
  hasProfile: boolean;
  userRole: UserRole | null;
  createProfile: (profileData: ProfileFormData) => Promise<{ success: boolean; error?: string }>;
  updateProfile: (profileData: Partial<ProfileFormData>) => Promise<{ success: boolean; error?: string }>;
  deleteProfile: () => Promise<{ success: boolean; error?: string }>;
  refreshProfile: () => Promise<void>;
  // Role management functions
  getUserRole: () => Promise<UserRole | null>;
  updateUserRole: (targetUserId: string, newRole: UserRole) => Promise<{ success: boolean; error?: string }>;
  hasRoleOrHigher: (requiredRole: UserRole) => boolean;
  getAllUsersWithRoles: () => Promise<{ data: Array<{id: string, full_name: string, role: UserRole, created_at: string}> | null; error?: string }>;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
};

export const ProfileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(false);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const { user } = useAuth();

  const refreshProfile = async () => {
    if (!user?.id) {
      setProfile(null);
      setHasProfile(false);
      setUserRole(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await ProfileService.getProfile(user.id);
      
      if (error) {
        console.error('Error fetching profile:', error);
        // Nu setăm profilul ca null dacă există o eroare, poate fi temporară
        if (error.message?.includes('neautentificat')) {
          setProfile(null);
          setHasProfile(false);
          setUserRole(null);
        }
      } else {
        setProfile(data);
        setHasProfile(!!data);
        setUserRole(data?.role || 'user');
      }
    } catch (error) {
      console.error('Error in refreshProfile:', error);
      setProfile(null);
      setHasProfile(false);
      setUserRole(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProfile();
  }, [user?.id]);

  const createProfile = async (profileData: ProfileFormData): Promise<{ success: boolean; error?: string }> => {
    if (!user?.id) {
      return { success: false, error: 'Utilizator neautentificat' };
    }

    try {
      const { data, error } = await ProfileService.createProfile(user.id, profileData);
      
      if (error) {
        console.error('Error creating profile:', error);
        return { success: false, error: error.message || 'Eroare la crearea profilului' };
      }

      setProfile(data);
      setHasProfile(true);
      setUserRole(data?.role || 'user');
      return { success: true };
    } catch (error) {
      console.error('Error in createProfile:', error);
      return { success: false, error: 'Eroare neașteptată la crearea profilului' };
    }
  };

  const updateProfile = async (profileData: Partial<ProfileFormData>): Promise<{ success: boolean; error?: string }> => {
    if (!user?.id) {
      console.log('Update profile failed: No authenticated user');
      return { success: false, error: 'Utilizator neautentificat' };
    }

    try {
      console.log('ProfileContext: Updating profile for user', user.id);
      console.log('ProfileContext: Profile data to update:', JSON.stringify(profileData));
      
      // Verificăm dacă profilul există înainte de actualizare
      console.log('ProfileContext: Checking if profile exists before update');
      const profileExists = await ProfileService.hasProfile(user.id);
      
      if (!profileExists) {
        console.log('ProfileContext: Profile does not exist, creating new profile');
        
        // Dacă profilul nu există, îl creăm mai întâi
        const newProfileData: ProfileFormData = {
          full_name: profileData.full_name || '',
          phone: profileData.phone || '',
          blood_type: (profileData.blood_type as BloodType) || 'A+',
          emergency_contact: profileData.emergency_contact || '',
          role: (profileData.role as UserRole) || 'user',
        };
        
        const createResult = await createProfile(newProfileData);
        
        if (!createResult.success) {
          console.error('ProfileContext: Failed to create profile:', createResult.error);
          return { success: false, error: createResult.error || 'Nu s-a putut crea profilul' };
        }
        
        console.log('ProfileContext: Profile created successfully');
        
        // Dacă am creat profilul cu succes, considerăm actualizarea reușită
        console.log('ProfileContext: Profile created successfully, considering update successful');
        return { success: true };
      }
      
      // Acum actualizăm profilul
      console.log('ProfileContext: Proceeding with profile update');
      const { data, error } = await ProfileService.updateProfile(user.id, profileData);
      
      console.log('ProfileContext: Update result - data:', data ? 'received' : 'null', 'error:', error ? JSON.stringify(error) : 'none');
      
      if (error) {
        console.error('ProfileContext: Error updating profile:', error);
        
        // Verificăm dacă profilul există după eroare
        console.log('ProfileContext: Checking if profile exists after error');
        const profileExistsAfterError = await ProfileService.hasProfile(user.id);
        
        if (!profileExistsAfterError) {
          console.log('ProfileContext: Profile does not exist after error, attempting to create');
          
          // Încercăm să creăm profilul din nou
          const createResult = await createProfile({
            full_name: profileData.full_name || '',
            phone: profileData.phone || '',
            blood_type: (profileData.blood_type as BloodType) || 'A+',
            emergency_contact: profileData.emergency_contact || '',
            role: (profileData.role as UserRole) || 'user',
          });
          
          if (createResult.success) {
            console.log('ProfileContext: Successfully created profile after error');
            await refreshProfile();
            return { success: true };
          }
        }
        
        return { success: false, error: error.message || 'Eroare la actualizarea profilului' };
      }

      if (!data) {
        console.log('ProfileContext: No data returned from update operation');
        // Încercăm să reîmprospătăm profilul pentru a vedea dacă actualizarea a avut loc
        await refreshProfile();
        
        // Considerăm actualizarea reușită dacă profilul există după refresh
        if (profile) {
          console.log('ProfileContext: Profile exists after refresh, considering update successful');
          return { success: true };
        } else {
          console.log('ProfileContext: Profile does not exist after refresh');
          return { success: false, error: 'Profilul nu a fost găsit după actualizare' };
        }
      }

      // Actualizăm profilul în context cu datele returnate de server
      console.log('ProfileContext: Setting updated profile data');
      setProfile(data);
      setUserRole(data?.role || 'user');
      return { success: true };
    } catch (error) {
      console.error('ProfileContext: Error in updateProfile:', error);
      
      // Încercăm să reîmprospătăm profilul ca ultimă soluție
      try {
        console.log('ProfileContext: Refreshing profile as last resort');
        await refreshProfile();
        
        if (profile) {
          console.log('ProfileContext: Profile exists after refresh, considering update successful');
          return { success: true };
        }
      } catch (refreshError) {
        console.error('ProfileContext: Error refreshing profile:', refreshError);
      }
      
      return { success: false, error: 'Eroare neașteptată la actualizarea profilului' };
    }
  };

  const deleteProfile = async (): Promise<{ success: boolean; error?: string }> => {
    if (!user?.id) {
      return { success: false, error: 'Utilizator neautentificat' };
    }

    try {
      const { success, error } = await ProfileService.deleteProfile(user.id);
      
      if (!success) {
        console.error('Error deleting profile:', error);
        return { success: false, error: error?.message || 'Eroare la ștergerea profilului' };
      }

      // Resetăm starea după ștergere
      setProfile(null);
      setHasProfile(false);
      setUserRole(null);
      return { success: true };
    } catch (error) {
      console.error('Error in deleteProfile:', error);
      return { success: false, error: 'Eroare neașteptată la ștergerea profilului' };
    }
  };

  // Role management functions
  const getUserRole = async (): Promise<UserRole | null> => {
    if (!user?.id) return null;
    
    try {
      const { role } = await ProfileService.getUserRole(user.id);
      setUserRole(role);
      return role;
    } catch (error) {
      console.error('Error getting user role:', error);
      return null;
    }
  };

  const updateUserRole = async (targetUserId: string, newRole: UserRole): Promise<{ success: boolean; error?: string }> => {
    if (!user?.id) {
      return { success: false, error: 'Utilizator neautentificat' };
    }

    try {
      const result = await ProfileService.updateUserRole(targetUserId, newRole, user.id);
      
      if (!result.success) {
        return { success: false, error: result.error?.message || 'Eroare la actualizarea rolului' };
      }

      // Dacă am actualizat propriul rol, reîmprospătăm profilul
      if (targetUserId === user.id) {
        await refreshProfile();
      }

      return { success: true };
    } catch (error) {
      console.error('Error updating user role:', error);
      return { success: false, error: 'Eroare neașteptată la actualizarea rolului' };
    }
  };

  const hasRoleOrHigher = (requiredRole: UserRole): boolean => {
    if (!userRole) return false;

    const roleHierarchy: Record<UserRole, number> = {
      'user': 1,
      'admin': 2,
      'superadmin': 3
    };

    return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
  };

  const getAllUsersWithRoles = async (): Promise<{ data: Array<{id: string, full_name: string, role: UserRole, created_at: string}> | null; error?: string }> => {
    if (!user?.id) {
      return { data: null, error: 'Utilizator neautentificat' };
    }

    try {
      const result = await ProfileService.getAllUsersWithRoles(user.id);
      
      if (result.error) {
        return { data: null, error: result.error.message || 'Eroare la încărcarea utilizatorilor' };
      }

      return { data: result.data, error: undefined };
    } catch (error) {
      console.error('Error getting all users with roles:', error);
      return { data: null, error: 'Eroare neașteptată la încărcarea utilizatorilor' };
    }
  };

  const value = {
    profile,
    loading,
    hasProfile,
    userRole,
    createProfile,
    updateProfile,
    deleteProfile,
    refreshProfile,
    getUserRole,
    updateUserRole,
    hasRoleOrHigher,
    getAllUsersWithRoles,
  };

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
};