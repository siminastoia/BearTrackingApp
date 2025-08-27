/**
 * Utilități pentru lucrul cu date în aplicația Bear Tracking
 */

export type DateFilterType = 'all' | 'today' | 'yesterday' | 'last3days' | 'lastWeek' | 'last2weeks' | 'lastMonth';

export interface DateRange {
  start: Date;
  end: Date;
}

export class DateUtils {
  /**
   * Obține intervalul de date pentru un tip de filtru dat
   */
  static getDateRangeForFilter(filterType: DateFilterType): DateRange | null {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (filterType) {
      case 'all':
        return null; // Nu filtrează după dată
        
      case 'today':
        return {
          start: today,
          end: new Date(today.getTime() + 24 * 60 * 60 * 1000 - 1) // Sfârșitul zilei de azi
        };
        
      case 'yesterday':
        const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
        return {
          start: yesterday,
          end: new Date(yesterday.getTime() + 24 * 60 * 60 * 1000 - 1)
        };
        
      case 'last3days':
        return {
          start: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
          end: new Date(today.getTime() + 24 * 60 * 60 * 1000 - 1)
        };
        
      case 'lastWeek':
        return {
          start: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000),
          end: new Date(today.getTime() + 24 * 60 * 60 * 1000 - 1)
        };
        
      case 'last2weeks':
        return {
          start: new Date(today.getTime() - 14 * 24 * 60 * 60 * 1000),
          end: new Date(today.getTime() + 24 * 60 * 60 * 1000 - 1)
        };
        
      case 'lastMonth':
        return {
          start: new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000),
          end: new Date(today.getTime() + 24 * 60 * 60 * 1000 - 1)
        };
        
      default:
        return null;
    }
  }

  /**
   * Verifică dacă o dată se află în intervalul specificat
   */
  static isDateInRange(date: Date, range: DateRange): boolean {
    return date >= range.start && date <= range.end;
  }

  /**
   * Filtrează o listă de rapoarte după intervalul de date
   */
  static filterReportsByDateRange<T extends { report_time: string }>(
    reports: T[],
    filterType: DateFilterType
  ): T[] {
    if (filterType === 'all') {
      return reports;
    }

    const dateRange = DateUtils.getDateRangeForFilter(filterType);
    if (!dateRange) {
      return reports;
    }

    return reports.filter(report => {
      const reportDate = new Date(report.report_time);
      return DateUtils.isDateInRange(reportDate, dateRange);
    });
  }

  /**
   * Formatează o dată pentru afișare
   */
  static formatDate(date: Date): string {
    return date.toLocaleDateString('ro-RO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Formatează o dată relativă (ex: "acum 2 ore", "ieri", etc.)
   */
  static formatRelativeDate(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMinutes < 1) {
      return 'acum';
    } else if (diffMinutes < 60) {
      return `acum ${diffMinutes} ${diffMinutes === 1 ? 'minut' : 'minute'}`;
    } else if (diffHours < 24) {
      return `acum ${diffHours} ${diffHours === 1 ? 'oră' : 'ore'}`;
    } else if (diffDays === 1) {
      return 'ieri';
    } else if (diffDays < 7) {
      return `acum ${diffDays} zile`;
    } else {
      return DateUtils.formatDate(date);
    }
  }

  /**
   * Obține eticheta pentru tipul de filtru
   */
  static getFilterLabel(filterType: DateFilterType): string {
    switch (filterType) {
      case 'all':
        return 'Toate rapoartele';
      case 'today':
        return 'Astăzi';
      case 'yesterday':
        return 'Ieri';
      case 'last3days':
        return 'Ultimele 3 zile';
      case 'lastWeek':
        return 'Ultima săptămână';
      case 'last2weeks':
        return 'Ultimele 2 săptămâni';
      case 'lastMonth':
        return 'Ultima lună';
      default:
        return 'Necunoscut';
    }
  }

  /**
   * Obține toate opțiunile de filtrare disponibile
   */
  static getFilterOptions(): Array<{ value: DateFilterType; label: string }> {
    return [
      { value: 'all', label: DateUtils.getFilterLabel('all') },
      { value: 'today', label: DateUtils.getFilterLabel('today') },
      { value: 'yesterday', label: DateUtils.getFilterLabel('yesterday') },
      { value: 'last3days', label: DateUtils.getFilterLabel('last3days') },
      { value: 'lastWeek', label: DateUtils.getFilterLabel('lastWeek') },
      { value: 'last2weeks', label: DateUtils.getFilterLabel('last2weeks') },
      { value: 'lastMonth', label: DateUtils.getFilterLabel('lastMonth') },
    ];
  }
}