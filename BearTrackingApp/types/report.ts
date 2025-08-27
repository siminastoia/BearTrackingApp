export interface BearReport {
  id: string;
  user_id: string;
  latitude: number;
  longitude: number;
  user_name: string;
  phone_number: string;
  blood_type?: string;
  observed_behavior?: string;
  report_time: string;
  created_at: string;
  updated_at: string;
}

export interface BearReportFormData {
  observed_behavior?: string;
}

export interface BearReportWithUserInfo extends BearReport {
  user_full_name: string;
  user_phone: string;
  user_blood_type: string;
}

export const BEAR_BEHAVIORS = [
  'Calm și pașnic',
  'Caută hrană',
  'Cu pui',
  'Agresiv',
  'Speriat/Fugărit',
  'Rănit',
  'Mort',
  'Altul'
];

export type BearBehavior = typeof BEAR_BEHAVIORS[number];