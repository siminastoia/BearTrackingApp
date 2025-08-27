import { supabase } from '../lib/supabase';
import { Profile, ProfileFormData, UserRole } from '../types/profile';

export class ProfileService {
  /**
   * Creează un profil nou pentru utilizatorul autentificat
   */
  static async createProfile(userId: string, profileData: ProfileFormData): Promise<{ data: Profile | null; error: any }> {
    try {
      console.log('Creating profile for userId:', userId);
      console.log('Profile data:', JSON.stringify(profileData));
      
      // Validăm că utilizatorul este autentificat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== userId) {
        console.log('Authentication validation failed in createProfile');
        return { data: null, error: { message: 'Utilizator neautentificat sau ID invalid' } };
      }
      
      // Verificăm dacă profilul există deja
      const profileExists = await this.hasProfile(userId);
      
      if (profileExists) {
        console.log('Profile already exists, using upsert instead of insert');
        
        // Dacă profilul există deja, folosim upsert în loc de insert
        const { data, error } = await supabase
          .from('profiles')
          .upsert({
            id: userId,
            ...profileData,
            role: profileData.role || 'user', // Default role
          }, {
            onConflict: 'id',
            ignoreDuplicates: false,
          })
          .select('*')
          .maybeSingle();
        
        if (error) {
          console.error('Supabase error upserting profile:', error);
          return { data: null, error };
        }
        
        if (!data) {
          console.log('Upsert succeeded but no data returned');
          
          // Încercăm să obținem profilul după upsert
          const refreshedProfile = await this.getProfile(userId);
          
          if (refreshedProfile.data) {
            console.log('Successfully retrieved profile after upsert');
            return { data: refreshedProfile.data, error: null };
          }
          
          return { data: null, error: { message: 'Profilul a fost actualizat dar nu a putut fi returnat' } };
        }
        
        console.log('Profile upsert successful');
        return { data, error: null };
      }
      
      // Dacă profilul nu există, îl creăm
      console.log('Creating new profile');
      const { data, error } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          ...profileData,
          role: profileData.role || 'user', // Default role
          // Nu setăm manual created_at și updated_at, le lasăm pe default-urile din DB
        })
        .select('*')
        .maybeSingle();

      if (error) {
        console.error('Supabase error creating profile:', error);
        
        // Verificăm dacă eroarea este de tip "duplicate key" - profilul există deja
        if (error.code === '23505') { // Cod PostgreSQL pentru duplicate key violation
          console.log('Profile already exists (duplicate key), fetching existing profile');
          
          // Obținem profilul existent
          const existingProfile = await this.getProfile(userId);
          
          if (existingProfile.data) {
            console.log('Successfully retrieved existing profile');
            return { data: existingProfile.data, error: null };
          }
        }
        
        return { data: null, error };
      }

      if (!data) {
        console.log('Insert succeeded but no data returned');
        
        // Încercăm să obținem profilul după insert
        const refreshedProfile = await this.getProfile(userId);
        
        if (refreshedProfile.data) {
          console.log('Successfully retrieved profile after insert');
          return { data: refreshedProfile.data, error: null };
        }
        
        return { data: null, error: { message: 'Profilul a fost creat dar nu a putut fi returnat' } };
      }

      console.log('Profile creation successful');
      return { data, error: null };
    } catch (error) {
      console.error('Error creating profile:', error);
      return { data: null, error: { message: 'Eroare neașteptată la crearea profilului' } };
    }
  }

  /**
   * Obține profilul utilizatorului autentificat
   */
  static async getProfile(userId: string): Promise<{ data: Profile | null; error: any }> {
    try {
      // Validăm că utilizatorul este autentificat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== userId) {
        return { data: null, error: { message: 'Utilizator neautentificat sau ID invalid' } };
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle(); // Folosim maybeSingle în loc de single pentru a evita eroarea PGRST116

      if (error) {
        console.error('Supabase error fetching profile:', error);
        return { data: null, error };
      }

      // data va fi null dacă nu s-a găsit niciun profil
      return { data, error: null };
    } catch (error) {
      console.error('Error fetching profile:', error);
      return { data: null, error: { message: 'Eroare neașteptată la încărcarea profilului' } };
    }
  }

  /**
   * Actualizează profilul utilizatorului autentificat
   */
  static async updateProfile(userId: string, profileData: Partial<ProfileFormData>): Promise<{ data: Profile | null; error: any }> {
    try {
      console.log('Starting profile update for userId:', userId);
      console.log('Profile data to update:', JSON.stringify(profileData));
      
      // Validăm că utilizatorul este autentificat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== userId) {
        console.log('Authentication validation failed:', user?.id, userId);
        return { data: null, error: { message: 'Utilizator neautentificat sau ID invalid' } };
      }
      console.log('User authenticated successfully:', user.id);

      // Verificăm dacă profilul există și încercăm să-l creăm dacă nu există
      console.log('Checking if profile exists and creating if needed...');
      
      // Verificăm direct în baza de date
      const { count, error: countError } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('id', userId);
      
      console.log('Profile existence check - count:', count, 'error:', countError);
      
      if (countError) {
        console.error('Error checking profile existence:', countError);
        return { data: null, error: countError };
      }
      
      // Dacă profilul nu există, încercăm să-l creăm
      if (count === 0) {
        console.log('Profile does not exist, creating new profile...');
        
        // Creăm un profil nou cu datele furnizate
        const newProfileData: ProfileFormData = {
          full_name: profileData.full_name || '',
          phone: profileData.phone || '',
          blood_type: profileData.blood_type || 'A+',
          emergency_contact: profileData.emergency_contact || '',
          role: profileData.role || 'user',
        };
        
        const createResult = await this.createProfile(userId, newProfileData);
        
        if (createResult.error) {
          console.error('Error creating profile:', createResult.error);
          return { data: null, error: createResult.error };
        }
        
        if (createResult.data) {
          console.log('Successfully created new profile');
          return { data: createResult.data, error: null };
        }
      }
      
      // Dacă am ajuns aici, profilul există sau tocmai a fost creat
      // Acum putem face update direct
      console.log('Proceeding with direct update...');
      
      // Executăm operația de update
      const { data, error } = await supabase
        .from('profiles')
        .update({
          ...profileData,
        })
        .eq('id', userId)
        .select('*')
        .single();
      
      console.log('Update operation result - data:', data ? 'received' : 'null', 'error:', error);

      if (error) {
        console.error('Supabase error updating profile:', error);
        
        // Încercăm o abordare alternativă cu upsert
        console.log('Trying alternative approach with upsert...');
        
        // Obținem profilul existent pentru a combina datele
        const existingProfile = await this.getProfile(userId);
        
        if (!existingProfile.data) {
          console.log('Could not retrieve existing profile for upsert');
          return { data: null, error };
        }
        
        // Combinăm datele existente cu cele noi
        const completeProfileData = {
          ...existingProfile.data,
          ...profileData,
        };
        
        // Executăm operația de upsert
        const upsertResult = await supabase
          .from('profiles')
          .upsert(completeProfileData)
          .select('*')
          .single();
        
        if (upsertResult.error) {
          console.error('Upsert also failed:', upsertResult.error);
          return { data: null, error: upsertResult.error };
        }
        
        return { data: upsertResult.data, error: null };
      }

      console.log('Profile update successful, returning data');
      return { data, error: null };
    } catch (error) {
      console.error('Error updating profile:', error);
      
      // Încercăm să obținem profilul curent ca ultimă soluție
      try {
        console.log('Attempting to fetch current profile as fallback...');
        const currentProfile = await this.getProfile(userId);
        
        if (currentProfile.data) {
          console.log('Successfully retrieved current profile as fallback');
          return { data: currentProfile.data, error: null };
        }
      } catch (fallbackError) {
        console.error('Fallback retrieval also failed:', fallbackError);
      }
      
      return { data: null, error: { message: 'Eroare neașteptată la actualizarea profilului' } };
    }
  }

  /**
   * Verifică dacă utilizatorul are un profil creat
   */
  static async hasProfile(userId: string): Promise<boolean> {
    try {
      console.log('Checking if profile exists for userId:', userId);
      
      // Validăm că utilizatorul este autentificat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== userId) {
        console.log('User authentication validation failed in hasProfile');
        return false;
      }

      // Folosim count pentru a verifica existența profilului - mai eficient și mai fiabil
      const { count, error } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('id', userId);
      
      console.log('Profile existence check result - count:', count, 'error:', error);

      // Dacă există erori, le logăm dar returnăm false pentru siguranță
      if (error) {
        console.error('Error checking profile existence:', error);
        return false;
      }

      // Dacă count este 1 sau mai mare, profilul există
      const exists = count !== null && count > 0;
      console.log('Profile exists:', exists);
      return exists;
    } catch (error) {
      console.error('Error checking profile existence:', error);
      return false;
    }
  }

  /**
   * Șterge profilul utilizatorului autentificat
   */
  static async deleteProfile(userId: string): Promise<{ success: boolean; error: any }> {
    try {
      // Validăm că utilizatorul este autentificat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== userId) {
        return { success: false, error: { message: 'Utilizator neautentificat sau ID invalid' } };
      }

      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId);

      if (error) {
        console.error('Supabase error deleting profile:', error);
        return { success: false, error };
      }

      return { success: true, error: null };
    } catch (error) {
      console.error('Error deleting profile:', error);
      return { success: false, error: { message: 'Eroare neașteptată la ștergerea profilului' } };
    }
  }

  /**
   * Obține rolul utilizatorului
   */
  static async getUserRole(userId: string): Promise<{ role: UserRole | null; error: any }> {
    try {
      // Validăm că utilizatorul este autentificat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== userId) {
        return { role: null, error: { message: 'Utilizator neautentificat sau ID invalid' } };
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.error('Supabase error fetching user role:', error);
        return { role: null, error };
      }

      return { role: data?.role || 'user', error: null };
    } catch (error) {
      console.error('Error fetching user role:', error);
      return { role: null, error: { message: 'Eroare neașteptată la încărcarea rolului' } };
    }
  }

  /**
   * Actualizează rolul unui utilizator (doar pentru superadmin)
   */
  static async updateUserRole(targetUserId: string, newRole: UserRole, currentUserId: string): Promise<{ success: boolean; error?: any }> {
    try {
      // Verificăm că utilizatorul curent este autentificat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== currentUserId) {
        return { success: false, error: { message: 'Utilizator neautentificat' } };
      }

      // Verificăm că utilizatorul curent este superadmin
      const { role: currentUserRole } = await this.getUserRole(currentUserId);
      if (currentUserRole !== 'superadmin') {
        return { success: false, error: { message: 'Nu aveți permisiunea să modificați rolurile' } };
      }

      // Actualizăm rolul utilizatorului țintă
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', targetUserId);

      if (error) {
        console.error('Supabase error updating user role:', error);
        return { success: false, error };
      }

      return { success: true };
    } catch (error) {
      console.error('Error updating user role:', error);
      return { success: false, error: { message: 'Eroare neașteptată la actualizarea rolului' } };
    }
  }

  /**
   * Verifică dacă utilizatorul are un anumit rol sau mai mare
   */
  static async hasRoleOrHigher(userId: string, requiredRole: UserRole): Promise<boolean> {
    try {
      const { role } = await this.getUserRole(userId);
      if (!role) return false;

      const roleHierarchy: Record<UserRole, number> = {
        'user': 1,
        'admin': 2,
        'superadmin': 3
      };

      return roleHierarchy[role] >= roleHierarchy[requiredRole];
    } catch (error) {
      console.error('Error checking user role:', error);
      return false;
    }
  }

  /**
   * Obține toți utilizatorii cu rolurile lor (doar pentru admin și superadmin)
   */
  static async getAllUsersWithRoles(currentUserId: string): Promise<{ data: Array<{id: string, full_name: string, role: UserRole, created_at: string}> | null; error: any }> {
    try {
      // Verificăm că utilizatorul curent este autentificat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== currentUserId) {
        return { data: null, error: { message: 'Utilizator neautentificat' } };
      }

      // Verificăm că utilizatorul curent este admin sau superadmin
      const hasPermission = await this.hasRoleOrHigher(currentUserId, 'admin');
      if (!hasPermission) {
        return { data: null, error: { message: 'Nu aveți permisiunea să vizualizați utilizatorii' } };
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, role, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase error fetching users with roles:', error);
        return { data: null, error };
      }

      return { data, error: null };
    } catch (error) {
      console.error('Error fetching users with roles:', error);
      return { data: null, error: { message: 'Eroare neașteptată la încărcarea utilizatorilor' } };
    }
  }
}