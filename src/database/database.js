import * as SQLite from 'expo-sqlite';
import { runMigrations } from './migrations';

const DATABASE_NAME = 'rentroost.db';

let databaseInstance = null;
let initializationPromise = null;

/**
 * Returns the shared SQLite database instance.
 * Opens and initializes the database only once (offline-first, never resets existing data).
 */
export async function getDatabase() {
  if (databaseInstance) {
    return databaseInstance;
  }

  if (!initializationPromise) {
    initializationPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);

      // Enable foreign keys and WAL mode for safer concurrent reads/writes
      await db.execAsync(`
        PRAGMA foreign_keys = ON;
        PRAGMA journal_mode = WAL;
      `);

      // Apply only pending schema migrations without resetting existing data
      await runMigrations(db);

      databaseInstance = db;
      return db;
    })().catch((error) => {
      initializationPromise = null;
      throw error;
    });
  }

  return initializationPromise;
}

/**
 * Explicit initializer for app startup.
 * Returns basic health information about the database and current schema version.
 */
export async function initializeDatabase() {
  const db = await getDatabase();
  const row = await db.getFirstAsync(
    'SELECT COALESCE(MAX(version), 0) AS version FROM schema_migrations;'
  );

  return {
    name: DATABASE_NAME,
    schemaVersion: row?.version ?? 0,
    ready: true,
  };
}
