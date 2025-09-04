import { supabase } from '../lib/supabase';
import { Announcement, CreateAnnouncementData } from '../types/announcement';

export class AnnouncementService {
  /**
   * Obține toate anunțurile, sortate după data publicării (cele mai noi primele)
   * Anunțurile pinned apar primele
   */
  static async getAnnouncements(): Promise<Announcement[]> {
    try {
      // Obține anunțurile
      const { data: announcementsData, error: announcementsError } = await supabase
        .from('announcements')
        .select('id, author_id, title, body, pinned, published_at')
        .order('pinned', { ascending: false })
        .order('published_at', { ascending: false });

      if (announcementsError) {
        console.error('Error fetching announcements:', announcementsError);
        throw announcementsError;
      }

      if (!announcementsData || announcementsData.length === 0) {
        return [];
      }

      // Obține informațiile autorilor
      const authorIds = [...new Set(announcementsData.map(a => a.author_id))];
      const { data: authorsData, error: authorsError } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', authorIds);

      if (authorsError) {
        console.error('Error fetching authors:', authorsError);
        // Nu aruncăm eroarea aici, doar logăm și continuăm fără numele autorilor
      }

      // Creează un map pentru numele autorilor
      const authorsMap = new Map();
      if (authorsData) {
        authorsData.forEach(author => {
          authorsMap.set(author.id, author.full_name);
        });
      }

      // Combină datele
      const announcements: Announcement[] = announcementsData.map(item => ({
        id: item.id,
        author_id: item.author_id,
        title: item.title,
        body: item.body,
        pinned: item.pinned,
        published_at: item.published_at,
        author_name: authorsMap.get(item.author_id) || 'Autor autorizat - Salvamont'
      }));

      return announcements;
    } catch (error) {
      console.error('Error in getAnnouncements:', error);
      throw error;
    }
  }

  /**
   * Creează un anunț nou (doar pentru authority)
   */
  static async createAnnouncement(data: CreateAnnouncementData): Promise<Announcement> {
    try {
      // Creează anunțul
      const { data: announcement, error: insertError } = await supabase
        .from('announcements')
        .insert({
          title: data.title,
          body: data.body,
          pinned: data.pinned || false
        })
        .select('id, author_id, title, body, pinned, published_at')
        .single();

      if (insertError) {
        console.error('Error creating announcement:', insertError);
        throw insertError;
      }

      // Obține numele autorului
      const { data: authorData, error: authorError } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', announcement.author_id)
        .single();

      if (authorError) {
        console.error('Error fetching author name:', authorError);
        // Nu aruncăm eroarea, doar logăm și continuăm fără numele autorului
      }

      return {
        id: announcement.id,
        author_id: announcement.author_id,
        title: announcement.title,
        body: announcement.body,
        pinned: announcement.pinned,
        published_at: announcement.published_at,
        author_name: authorData?.full_name || 'Autor autorizat - Salvamont'
      };
    } catch (error) {
      console.error('Error in createAnnouncement:', error);
      throw error;
    }
  }

  /**
   * Șterge un anunț (doar autorul poate șterge propriile anunțuri)
   */
  static async deleteAnnouncement(announcementId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('announcements')
        .delete()
        .eq('id', announcementId);

      if (error) {
        console.error('Error deleting announcement:', error);
        throw error;
      }
    } catch (error) {
      console.error('Error in deleteAnnouncement:', error);
      throw error;
    }
  }

  /**
   * Abonează-te la schimbările în timp real pentru anunțuri
   */
  static subscribeToAnnouncements(callback: (announcements: Announcement[]) => void) {
    const subscription = supabase
      .channel('announcements_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'announcements'
        },
        async () => {
          // Când se întâmplă o schimbare, reîncarcă toate anunțurile
          try {
            const announcements = await AnnouncementService.getAnnouncements();
            callback(announcements);
          } catch (error) {
            console.error('Error reloading announcements after change:', error);
          }
        }
      )
      .subscribe();

    return subscription;
  }
}