export interface Announcement {
  id: string;
  author_id: string;
  title: string;
  body: string;
  pinned: boolean;
  published_at: string;
  // Optional fields for display purposes
  author_name?: string;
}

export interface AnnouncementFormData {
  title: string;
  body: string;
  pinned: boolean;
}

export interface CreateAnnouncementData {
  title: string;
  body: string;
  pinned?: boolean;
}