export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type UserRole = 'basic' | 'authority';

export type RequestAuthority = 'Da' | 'Nu';

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  blood_type: BloodType;
  emergency_contact: string;
  role: UserRole;
  request_authority: RequestAuthority;
  created_at: string;
  updated_at: string;
}

export interface ProfileFormData {
  full_name: string;
  phone: string;
  blood_type: BloodType;
  emergency_contact: string;
  role?: UserRole; // Optional in form data, defaults to 'basic'
  request_authority?: RequestAuthority; // Optional in form data, defaults to 'Nu'
}

export const BLOOD_TYPES: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const USER_ROLES: UserRole[] = ['basic', 'authority'];

export const ROLE_LABELS: Record<UserRole, string> = {
  basic: 'Utilizator de bază',
  authority: 'Autoritate'
};

export const REQUEST_AUTHORITY_OPTIONS: RequestAuthority[] = ['Nu', 'Da'];

export const REQUEST_AUTHORITY_LABELS: Record<RequestAuthority, string> = {
  Nu: 'Nu',
  Da: 'Da'
};