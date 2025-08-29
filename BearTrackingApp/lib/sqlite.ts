import * as SQLite from 'expo-sqlite';

export interface QueuedReport {
  id?: number;
  payload: string;
  attempts: number;
  created_at: string;
}

export interface ReportPayload {
  latitude: number;
  longitude: number;
  observed_behavior: string;
  report_time: string;
  source: string;
}

let database: SQLite.SQLiteDatabase | null = null;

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
        created_at TEXT DEFAULT (datetime('now'))
      );
    `);

    return database;
  } catch (error) {
    console.error('Error opening database:', error);
    throw error;
  }
}

export async function insertQueuedReport(payload: ReportPayload): Promise<void> {
  try {
    const db = await openDB();
    await db.runAsync(
      'INSERT INTO queued_reports (payload) VALUES (?)',
      [JSON.stringify(payload)]
    );
  } catch (error) {
    console.error('Error inserting queued report:', error);
    throw error;
  }
}

export async function getQueuedReports(): Promise<QueuedReport[]> {
  try {
    const db = await openDB();
    const result = await db.getAllAsync('SELECT * FROM queued_reports ORDER BY created_at ASC');
    return result as QueuedReport[];
  } catch (error) {
    console.error('Error getting queued reports:', error);
    throw error;
  }
}

export async function deleteQueuedReport(id: number): Promise<void> {
  try {
    const db = await openDB();
    await db.runAsync('DELETE FROM queued_reports WHERE id = ?', [id]);
  } catch (error) {
    console.error('Error deleting queued report:', error);
    throw error;
  }
}

export async function incrementAttempts(id: number): Promise<void> {
  try {
    const db = await openDB();
    await db.runAsync('UPDATE queued_reports SET attempts = attempts + 1 WHERE id = ?', [id]);
  } catch (error) {
    console.error('Error incrementing attempts:', error);
    throw error;
  }
}