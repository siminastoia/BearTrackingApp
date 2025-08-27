export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type UserRole = 'user' | 'admin' | 'superadmin';

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  blood_type: BloodType;
  emergency_contact: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface ProfileFormData {
  full_name: string;
  phone: string;
  blood_type: BloodType;
  emergency_contact: string;
  role?: UserRole; // Optional in form data, defaults to 'user'
}

export const BLOOD_TYPES: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const USER_ROLES: UserRole[] = ['user', 'admin', 'superadmin'];

export const ROLE_LABELS: Record<UserRole, string> = {
  user: 'Utilizator',
  admin: 'Administrator',
  superadmin: 'Super Administrator'
};