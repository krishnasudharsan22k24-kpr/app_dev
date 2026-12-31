/**
 * Versioned SQLite migrations for RentRoost.
 *
 * Rules:
 * - Never modify or delete a migration that has already been released.
 * - Always append a new migration object with a strictly incrementing `version`.
 * - Use `CREATE TABLE IF NOT EXISTS` where appropriate so migrations stay safe.
 * - Keep Module 1 minimal: only foundation metadata, no premature business tables.
 */
export const MIGRATIONS = [
  {
    version: 1,
    name: 'create_app_metadata',
    up: async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS app_metadata (
          key TEXT PRIMARY KEY NOT NULL,
          value TEXT,
          updated_at TEXT NOT NULL
        );
      `);

      const now = new Date().toISOString();
      await db.runAsync(
        `INSERT OR IGNORE INTO app_metadata (key, value, updated_at) VALUES (?, ?, ?);`,
        ['app_name', 'RentRoost', now]
      );
      await db.runAsync(
        `INSERT OR IGNORE INTO app_metadata (key, value, updated_at) VALUES (?, ?, ?);`,
        ['currency', 'INR', now]
      );
    },
  },
];

/**
 * Ensures the `schema_migrations` tracking table exists and executes
 * any pending migrations in ascending version order inside transactions.
 */
export async function runMigrations(db) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  const appliedRows = await db.getAllAsync(
    'SELECT version FROM schema_migrations ORDER BY version ASC;'
  );
  const appliedVersions = new Set(appliedRows.map((row) => row.version));

  const pendingMigrations = MIGRATIONS
    .filter((migration) => !appliedVersions.has(migration.version))
    .sort((a, b) => a.version - b.version);

  for (const migration of pendingMigrations) {
    await db.withTransactionAsync(async () => {
      await migration.up(db);
      await db.runAsync(
        'INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?);',
        [migration.version, migration.name, new Date().toISOString()]
      );
    });
  }

  return {
    appliedCount: pendingMigrations.length,
    totalMigrations: MIGRATIONS.length,
  };
}
