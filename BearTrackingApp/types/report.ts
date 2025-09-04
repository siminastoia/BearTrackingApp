export type ReportStatus = 'new' | 'in progress' | 'closed';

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
  status: ReportStatus;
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

export const REPORT_STATUSES: ReportStatus[] = ['new', 'in progress', 'closed'];

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  new: 'Nou',
  'in progress': 'În progres',
  closed: 'Închis'
};

export const REPORT_STATUS_COLORS: Record<ReportStatus, string> = {
  new: '#FF9500',
  'in progress': '#007AFF',
  closed: '#34C759'
};

export const REPORT_STATUS_ICONS: Record<ReportStatus, string> = {
  new: 'alert-circle',
  'in progress': 'time',
  closed: 'checkmark-circle'
};