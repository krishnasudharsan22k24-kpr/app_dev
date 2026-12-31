/**
 * Versioned SQLite migrations for RentRoost.
 *
 * Rules:
 * - Never modify or delete a migration that has already been released.
 * - Always append a new migration object with a strictly incrementing `version`.
 * - Use `CREATE TABLE IF NOT EXISTS` where appropriate so migrations stay safe.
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
  {
    version: 2,
    name: 'create_landlord_profile_and_settings',
    up: async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS landlord_profile (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          full_name TEXT DEFAULT '',
          photo_uri TEXT DEFAULT '',
          phone TEXT DEFAULT '',
          email TEXT DEFAULT '',
          address TEXT DEFAULT '',
          city TEXT DEFAULT '',
          state TEXT DEFAULT '',
          pin_code TEXT DEFAULT '',
          business_name TEXT DEFAULT '',
          logo_uri TEXT DEFAULT '',
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS app_settings (
          key TEXT PRIMARY KEY NOT NULL,
          value TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
      `);

      const now = new Date().toISOString();
      await db.runAsync(
        `INSERT OR IGNORE INTO landlord_profile (id, full_name, updated_at) VALUES (1, '', ?);`,
        [now]
      );

      const defaults = [
        ['currency', 'INR'],
        ['date_format', 'DD MMM YYYY'],
        ['theme', 'system'],
        ['notifications_enabled', '1'],
        ['reminder_days', '7,5,3,1,0'],
      ];
      for (const [key, value] of defaults) {
        await db.runAsync(
          `INSERT OR IGNORE INTO app_settings (key, value, updated_at) VALUES (?, ?, ?);`,
          [key, value, now]
        );
      }
    },
  },
  {
    version: 3,
    name: 'create_properties_and_flats',
    up: async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS properties (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          property_type TEXT NOT NULL DEFAULT 'Apartment',
          photo_uri TEXT DEFAULT '',
          address TEXT NOT NULL DEFAULT '',
          city TEXT DEFAULT '',
          state TEXT DEFAULT '',
          pin_code TEXT DEFAULT '',
          floors INTEGER DEFAULT 1,
          description TEXT DEFAULT '',
          notes TEXT DEFAULT '',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS flats (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          property_id INTEGER NOT NULL,
          flat_number TEXT NOT NULL,
          floor TEXT DEFAULT '',
          block TEXT DEFAULT '',
          bedrooms INTEGER DEFAULT 1,
          bathrooms INTEGER DEFAULT 1,
          furnishing TEXT DEFAULT 'Semi-Furnished',
          monthly_rent REAL NOT NULL DEFAULT 0,
          expected_deposit REAL NOT NULL DEFAULT 0,
          status TEXT NOT NULL DEFAULT 'Vacant',
          notes TEXT DEFAULT '',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          FOREIGN KEY (property_id) REFERENCES properties (id) ON DELETE RESTRICT,
          UNIQUE(property_id, flat_number)
        );
      `);
    },
  },
  {
    version: 4,
    name: 'create_tenants',
    up: async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS tenants (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          full_name TEXT NOT NULL,
          photo_uri TEXT DEFAULT '',
          phone TEXT NOT NULL,
          email TEXT DEFAULT '',
          permanent_address TEXT DEFAULT '',
          emergency_contact_name TEXT DEFAULT '',
          emergency_contact_phone TEXT DEFAULT '',
          property_id INTEGER,
          flat_id INTEGER,
          status TEXT NOT NULL DEFAULT 'Active',
          notes TEXT DEFAULT '',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          FOREIGN KEY (property_id) REFERENCES properties (id) ON DELETE SET NULL,
          FOREIGN KEY (flat_id) REFERENCES flats (id) ON DELETE SET NULL
        );
      `);
    },
  },
  {
    version: 5,
    name: 'create_agreements_and_deposits',
    up: async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS agreements (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          agreement_code TEXT UNIQUE NOT NULL,
          tenant_id INTEGER NOT NULL,
          property_id INTEGER NOT NULL,
          flat_id INTEGER NOT NULL,
          start_date TEXT NOT NULL,
          end_date TEXT NOT NULL,
          monthly_rent REAL NOT NULL,
          security_deposit REAL NOT NULL DEFAULT 0,
          due_day INTEGER NOT NULL DEFAULT 5,
          terms TEXT DEFAULT '',
          notes TEXT DEFAULT '',
          status TEXT NOT NULL DEFAULT 'Active',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          FOREIGN KEY (tenant_id) REFERENCES tenants (id) ON DELETE RESTRICT,
          FOREIGN KEY (property_id) REFERENCES properties (id) ON DELETE RESTRICT,
          FOREIGN KEY (flat_id) REFERENCES flats (id) ON DELETE RESTRICT
        );

        CREATE TABLE IF NOT EXISTS security_deposit_transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          agreement_id INTEGER NOT NULL,
          tx_type TEXT NOT NULL,
          amount REAL NOT NULL,
          tx_date TEXT NOT NULL,
          payment_method TEXT DEFAULT 'UPI',
          reference_no TEXT DEFAULT '',
          notes TEXT DEFAULT '',
          created_at TEXT NOT NULL,
          FOREIGN KEY (agreement_id) REFERENCES agreements (id) ON DELETE RESTRICT
        );
      `);
    },
  },
  {
    version: 6,
    name: 'create_rent_bills_payments_receipts_notifications',
    up: async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS rent_bills (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          bill_code TEXT UNIQUE NOT NULL,
          agreement_id INTEGER NOT NULL,
          tenant_id INTEGER NOT NULL,
          property_id INTEGER NOT NULL,
          flat_id INTEGER NOT NULL,
          billing_month TEXT NOT NULL,
          expected_rent REAL NOT NULL,
          due_date TEXT NOT NULL,
          amount_paid REAL NOT NULL DEFAULT 0,
          balance REAL NOT NULL,
          status TEXT NOT NULL DEFAULT 'Pending',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          FOREIGN KEY (agreement_id) REFERENCES agreements (id) ON DELETE RESTRICT,
          FOREIGN KEY (tenant_id) REFERENCES tenants (id) ON DELETE RESTRICT,
          FOREIGN KEY (property_id) REFERENCES properties (id) ON DELETE RESTRICT,
          FOREIGN KEY (flat_id) REFERENCES flats (id) ON DELETE RESTRICT,
          UNIQUE(agreement_id, billing_month)
        );

        CREATE TABLE IF NOT EXISTS payments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          bill_id INTEGER NOT NULL,
          agreement_id INTEGER NOT NULL,
          tenant_id INTEGER NOT NULL,
          property_id INTEGER NOT NULL,
          flat_id INTEGER NOT NULL,
          amount REAL NOT NULL,
          payment_date TEXT NOT NULL,
          payment_method TEXT NOT NULL DEFAULT 'UPI',
          transaction_id TEXT DEFAULT '',
          reference_no TEXT DEFAULT '',
          notes TEXT DEFAULT '',
          created_at TEXT NOT NULL,
          FOREIGN KEY (bill_id) REFERENCES rent_bills (id) ON DELETE RESTRICT
        );

        CREATE TABLE IF NOT EXISTS receipts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          receipt_number TEXT UNIQUE NOT NULL,
          payment_id INTEGER UNIQUE NOT NULL,
          bill_id INTEGER NOT NULL,
          file_uri TEXT DEFAULT '',
          generated_at TEXT NOT NULL,
          FOREIGN KEY (payment_id) REFERENCES payments (id) ON DELETE RESTRICT,
          FOREIGN KEY (bill_id) REFERENCES rent_bills (id) ON DELETE RESTRICT
        );

        CREATE TABLE IF NOT EXISTS notification_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          bill_id INTEGER,
          agreement_id INTEGER,
          notification_id TEXT DEFAULT '',
          title TEXT NOT NULL,
          body TEXT NOT NULL,
          scheduled_for TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'Scheduled',
          created_at TEXT NOT NULL
        );
      `);
    },
  },
  {
    version: 7,
    name: 'create_maintenance_expenses_and_backups',
    up: async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS maintenance_requests (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          request_code TEXT UNIQUE NOT NULL,
          property_id INTEGER NOT NULL,
          flat_id INTEGER,
          tenant_id INTEGER,
          title TEXT NOT NULL,
          description TEXT DEFAULT '',
          category TEXT NOT NULL DEFAULT 'General',
          priority TEXT NOT NULL DEFAULT 'Medium',
          status TEXT NOT NULL DEFAULT 'Pending',
          technician_name TEXT DEFAULT '',
          estimated_cost REAL DEFAULT 0,
          actual_cost REAL DEFAULT 0,
          request_date TEXT NOT NULL,
          completion_date TEXT DEFAULT '',
          photo_uri TEXT DEFAULT '',
          notes TEXT DEFAULT '',
          expense_id INTEGER,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          FOREIGN KEY (property_id) REFERENCES properties (id) ON DELETE RESTRICT
        );

        CREATE TABLE IF NOT EXISTS expenses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          expense_code TEXT UNIQUE NOT NULL,
          property_id INTEGER,
          flat_id INTEGER,
          maintenance_id INTEGER UNIQUE,
          category TEXT NOT NULL DEFAULT 'Other',
          amount REAL NOT NULL,
          expense_date TEXT NOT NULL,
          payment_method TEXT DEFAULT 'UPI',
          description TEXT DEFAULT '',
          receipt_uri TEXT DEFAULT '',
          notes TEXT DEFAULT '',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS backup_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          file_name TEXT NOT NULL,
          file_uri TEXT NOT NULL,
          schema_version INTEGER NOT NULL,
          record_count INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL
        );
      `);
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
