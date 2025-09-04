import * as SQLite from 'expo-sqlite';

export interface QueuedReport {
  id?: number;
  payload: string;
  attempts: number;
  created_at: string;
  status?: 'pending' | 'synced' | 'failed';
}

export interface ReportPayload {
  latitude: number;
  longitude: number;
  observed_behavior: string;
  report_time: string;
  source: string;
  user_id?: string;
  user_name?: string;
  phone_number?: string;
  blood_type?: string;
}

let database: SQLite.SQLiteDatabase | null = null;

/**
 * Initialize and open the SQLite database
 * Creates the queued_reports table if it doesn't exist
 */
export async function openDB(): Promise<SQLite.SQLiteDatabase> {
  if (database) {
    return database;
  }

  try {
    database = await SQLite.openDatabaseAsync('bear_reports.db');
    
    // Create table if not exists (idempotent migration)
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS queued_reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        payload TEXT NOT NULL,
        attempts INTEGER DEFAULT 0,
        status TEXT DEFAULT 'pending',
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      );
    `);

    // Create index for better performance
    await database.execAsync(`
      CREATE INDEX IF NOT EXISTS idx_queued_reports_status 
      ON queued_reports(status);
    `);

    // Create index for created_at for ordering
    await database.execAsync(`
      CREATE INDEX IF NOT EXISTS idx_queued_reports_created_at 
      ON queued_reports(created_at);
    `);

    console.log('SQLite database initialized successfully');
    return database;
  } catch (error) {
    console.error('Error opening database:', error);
    throw error;
  }
}

/**
 * Insert a new report into the offline queue
 */
export async function insertQueuedReport(payload: ReportPayload): Promise<number> {
  try {
    const db = await openDB();
    const result = await db.runAsync(
      'INSERT INTO queued_reports (payload, status) VALUES (?, ?)',
      [JSON.stringify(payload), 'pending']
    );
    
    console.log('Report queued successfully with ID:', result.lastInsertRowId);
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Error inserting queued report:', error);
    throw error;
  }
}

/**
 * Get all queued reports, optionally filtered by status
 */
export async function getQueuedReports(status?: 'pending' | 'synced' | 'failed'): Promise<QueuedReport[]> {
  try {
    const db = await openDB();
    let query = 'SELECT * FROM queued_reports';
    let params: any[] = [];
    
    if (status) {
      query += ' WHERE status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY created_at ASC';
    
    const result = await db.getAllAsync(query, params);
    return result.map(row => ({
      ...(row as any),
      status: (row as any).status || 'pending'
    })) as QueuedReport[];
  } catch (error) {
    console.error('Error getting queued reports:', error);
    throw error;
  }
}

/**
 * Get pending reports that need to be synced
 */
export async function getPendingReports(): Promise<QueuedReport[]> {
  return getQueuedReports('pending');
}

/**
 * Delete a queued report by ID
 */
export async function deleteQueuedReport(id: number): Promise<void> {
  try {
    const db = await openDB();
    await db.runAsync('DELETE FROM queued_reports WHERE id = ?', [id]);
    console.log('Queued report deleted:', id);
  } catch (error) {
    console.error('Error deleting queued report:', error);
    throw error;
  }
}

/**
 * Mark a report as synced
 */
export async function markReportAsSynced(id: number): Promise<void> {
  try {
    const db = await openDB();
    await db.runAsync(
      'UPDATE queued_reports SET status = ?, updated_at = datetime("now") WHERE id = ?',
      ['synced', id]
    );
    console.log('Report marked as synced:', id);
  } catch (error) {
    console.error('Error marking report as synced:', error);
    throw error;
  }
}

/**
 * Mark a report as failed
 */
export async function markReportAsFailed(id: number): Promise<void> {
  try {
    const db = await openDB();
    await db.runAsync(
      'UPDATE queued_reports SET status = ?, updated_at = datetime("now") WHERE id = ?',
      ['failed', id]
    );
    console.log('Report marked as failed:', id);
  } catch (error) {
    console.error('Error marking report as failed:', error);
    throw error;
  }
}

/**
 * Increment the attempts counter for a report
 */
export async function incrementAttempts(id: number): Promise<void> {
  try {
    const db = await openDB();
    await db.runAsync(
      'UPDATE queued_reports SET attempts = attempts + 1, updated_at = datetime("now") WHERE id = ?',
      [id]
    );
    console.log('Attempts incremented for report:', id);
  } catch (error) {
    console.error('Error incrementing attempts:', error);
    throw error;
  }
}

/**
 * Get the count of reports by status
 */
export async function getReportCounts(): Promise<{
  pending: number;
  synced: number;
  failed: number;
  total: number;
}> {
  try {
    const db = await openDB();
    const result = await db.getAllAsync(`
      SELECT 
        status,
        COUNT(*) as count
      FROM queued_reports 
      GROUP BY status
    `);
    
    const counts = {
      pending: 0,
      synced: 0,
      failed: 0,
      total: 0
    };
    
    result.forEach((row: any) => {
      const status = row.status || 'pending';
      counts[status as keyof typeof counts] = row.count;
      counts.total += row.count;
    });
    
    return counts;
  } catch (error) {
    console.error('Error getting report counts:', error);
    throw error;
  }
}

/**
 * Clean up old synced reports (older than specified days)
 */
export async function cleanupOldReports(daysOld: number = 30): Promise<number> {
  try {
    const db = await openDB();
    const result = await db.runAsync(
      `DELETE FROM queued_reports 
       WHERE status = 'synced' 
       AND created_at < datetime('now', '-${daysOld} days')`
    );
    
    console.log(`Cleaned up ${result.changes} old synced reports`);
    return result.changes;
  } catch (error) {
    console.error('Error cleaning up old reports:', error);
    throw error;
  }
}

/**
 * Reset failed reports back to pending for retry
 */
export async function resetFailedReports(): Promise<number> {
  try {
    const db = await openDB();
    const result = await db.runAsync(
      `UPDATE queued_reports 
       SET status = 'pending', attempts = 0, updated_at = datetime('now')
       WHERE status = 'failed'`
    );
    
    console.log(`Reset ${result.changes} failed reports to pending`);
    return result.changes;
  } catch (error) {
    console.error('Error resetting failed reports:', error);
    throw error;
  }
}

/**
 * Get database statistics
 */
export async function getDatabaseStats(): Promise<{
  totalReports: number;
  pendingReports: number;
  syncedReports: number;
  failedReports: number;
  oldestPending?: string;
  newestReport?: string;
}> {
  try {
    const db = await openDB();
    
    // Get counts by status
    const counts = await getReportCounts();
    
    // Get oldest pending report
    const oldestPending = await db.getFirstAsync(
      'SELECT created_at FROM queued_reports WHERE status = "pending" ORDER BY created_at ASC LIMIT 1'
    );
    
    // Get newest report
    const newestReport = await db.getFirstAsync(
      'SELECT created_at FROM queued_reports ORDER BY created_at DESC LIMIT 1'
    );
    
    return {
      totalReports: counts.total,
      pendingReports: counts.pending,
      syncedReports: counts.synced,
      failedReports: counts.failed,
      oldestPending: (oldestPending as any)?.created_at,
      newestReport: (newestReport as any)?.created_at,
    };
  } catch (error) {
    console.error('Error getting database stats:', error);
    throw error;
  }
}

/**
 * Close the database connection
 */
export async function closeDB(): Promise<void> {
  if (database) {
    try {
      await database.closeAsync();
      database = null;
      console.log('Database connection closed');
    } catch (error) {
      console.error('Error closing database:', error);
      throw error;
    }
  }
}