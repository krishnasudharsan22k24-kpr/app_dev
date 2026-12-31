import { getDatabase } from '../database';

export async function getLandlordProfile() {
  const db = await getDatabase();
  const row = await db.getFirstAsync('SELECT * FROM landlord_profile WHERE id = 1;');
  return row || { id: 1, full_name: '', phone: '', email: '', address: '', city: '', state: '', pin_code: '', business_name: '', photo_uri: '', logo_uri: '' };
}

export async function saveLandlordProfile(profile) {
  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO landlord_profile (
      id, full_name, photo_uri, phone, email, address, city, state, pin_code, business_name, logo_uri, updated_at
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      full_name = excluded.full_name,
      photo_uri = excluded.photo_uri,
      phone = excluded.phone,
      email = excluded.email,
      address = excluded.address,
      city = excluded.city,
      state = excluded.state,
      pin_code = excluded.pin_code,
      business_name = excluded.business_name,
      logo_uri = excluded.logo_uri,
      updated_at = excluded.updated_at;`,
    [
      profile.full_name || '',
      profile.photo_uri || '',
      profile.phone || '',
      profile.email || '',
      profile.address || '',
      profile.city || '',
      profile.state || '',
      profile.pin_code || '',
      profile.business_name || '',
      profile.logo_uri || '',
      now,
    ]
  );
  return getLandlordProfile();
}

export async function getAppSettings() {
  const db = await getDatabase();
  const rows = await db.getAllAsync('SELECT key, value FROM app_settings;');
  const map = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return map;
}

export async function updateAppSetting(key, value) {
  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at;`,
    [key, String(value), now]
  );
}
