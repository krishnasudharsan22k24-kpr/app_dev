import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { getDatabase } from '../database';
import { APP_CONFIG } from '../constants';

const BACKUP_TABLES = [
  'app_metadata',
  'landlord_profile',
  'app_settings',
  'properties',
  'flats',
  'tenants',
  'agreements',
  'security_deposit_transactions',
  'rent_bills',
  'payments',
  'receipts',
  'notification_logs',
  'maintenance_requests',
  'expenses',
];

export async function createBackup() {
  const db = await getDatabase();
  const data = {};
  const recordCounts = {};
  let totalRecords = 0;

  for (const table of BACKUP_TABLES) {
    const rows = await db.getAllAsync(`SELECT * FROM ${table};`);
    data[table] = rows;
    recordCounts[table] = rows.length;
    totalRecords += rows.length;
  }

  const schemaRow = await db.getFirstAsync('SELECT COALESCE(MAX(version), 0) AS version FROM schema_migrations;');
  const schemaVersion = schemaRow?.version ?? 0;

  const payload = {
    manifest: {
      app: APP_CONFIG.name,
      appVersion: APP_CONFIG.version,
      backupVersion: 1,
      schemaVersion,
      createdAt: new Date().toISOString(),
      totalRecords,
      recordCounts,
    },
    data,
  };

  const fileName = `rentroost-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  const fileUri = `${FileSystem.documentDirectory}${fileName}`;
  await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(payload, null, 2), {
    encoding: FileSystem.EncodingType.UTF8,
  });

  await db.runAsync(
    'INSERT INTO backup_logs (file_name, file_uri, schema_version, record_count, created_at) VALUES (?, ?, ?, ?, ?);',
    [fileName, fileUri, schemaVersion, totalRecords, payload.manifest.createdAt]
  );

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(fileUri, { mimeType: 'application/json', dialogTitle: 'Save RentRoost Backup' });
  }

  return payload.manifest;
}

export async function pickAndValidateBackup() {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/json',
    copyToCacheDirectory: true,
  });
  if (result.canceled || !result.assets?.[0]) return null;

  const raw = await FileSystem.readAsStringAsync(result.assets[0].uri, {
    encoding: FileSystem.EncodingType.UTF8,
  });
  const parsed = JSON.parse(raw);

  if (!parsed?.manifest || parsed.manifest.app !== 'RentRoost' || !parsed?.data) {
    throw new Error('Invalid or incompatible RentRoost backup file.');
  }

  return { uri: result.assets[0].uri, payload: parsed };
}

export async function restoreBackupPayload(payload) {
  const db = await getDatabase();
  // Create a local safety backup first
  await createBackup();

  await db.withTransactionAsync(async () => {
    await db.execAsync('PRAGMA foreign_keys = OFF;');
    try {
      for (const table of [...BACKUP_TABLES].reverse()) {
        if (payload.data[table]) {
          await db.runAsync(`DELETE FROM ${table};`);
        }
      }
      for (const table of BACKUP_TABLES) {
        const rows = payload.data[table] || [];
        for (const row of rows) {
          const cols = Object.keys(row);
          if (!cols.length) continue;
          const placeholders = cols.map(() => '?').join(', ');
          await db.runAsync(
            `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${placeholders});`,
            cols.map((c) => row[c])
          );
        }
      }
    } finally {
      await db.execAsync('PRAGMA foreign_keys = ON;');
    }
  });

  return payload.manifest;
}

export async function getBackupHistory() {
  const db = await getDatabase();
  return db.getAllAsync('SELECT * FROM backup_logs ORDER BY created_at DESC LIMIT 20;');
}
