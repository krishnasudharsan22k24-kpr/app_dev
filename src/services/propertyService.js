import { getDatabase } from '../database';

export async function getProperties(search = '') {
  const db = await getDatabase();
  const trimmed = search.trim();
  const where = trimmed ? 'WHERE p.name LIKE ? OR p.address LIKE ? OR p.city LIKE ?' : '';
  const params = trimmed ? [`%${trimmed}%`, `%${trimmed}%`, `%${trimmed}%`] : [];

  return db.getAllAsync(
    `SELECT p.*,
      COUNT(f.id) AS total_flats,
      SUM(CASE WHEN f.status = 'Occupied' THEN 1 ELSE 0 END) AS occupied_flats,
      SUM(CASE WHEN f.status = 'Vacant' THEN 1 ELSE 0 END) AS vacant_flats,
      COALESCE(SUM(CASE WHEN f.status = 'Occupied' THEN f.monthly_rent ELSE 0 END), 0) AS occupied_rent
     FROM properties p
     LEFT JOIN flats f ON f.property_id = p.id
     ${where}
     GROUP BY p.id
     ORDER BY p.created_at DESC;`,
    params
  );
}

export async function getPropertyById(id) {
  const db = await getDatabase();
  return db.getFirstAsync('SELECT * FROM properties WHERE id = ?;', [id]);
}

export async function saveProperty(data) {
  const db = await getDatabase();
  const now = new Date().toISOString();
  if (data.id) {
    await db.runAsync(
      `UPDATE properties SET name=?, property_type=?, photo_uri=?, address=?, city=?, state=?, pin_code=?, floors=?, description=?, notes=?, updated_at=? WHERE id=?;`,
      [data.name.trim(), data.property_type || 'Apartment', data.photo_uri || '', data.address || '', data.city || '', data.state || '', data.pin_code || '', Number(data.floors) || 1, data.description || '', data.notes || '', now, data.id]
    );
    return data.id;
  }
  const res = await db.runAsync(
    `INSERT INTO properties (name, property_type, photo_uri, address, city, state, pin_code, floors, description, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [data.name.trim(), data.property_type || 'Apartment', data.photo_uri || '', data.address || '', data.city || '', data.state || '', data.pin_code || '', Number(data.floors) || 1, data.description || '', data.notes || '', now, now]
  );
  return res.lastInsertRowId;
}

export async function deleteProperty(id) {
  const db = await getDatabase();
  const flatCount = await db.getFirstAsync('SELECT COUNT(*) AS c FROM flats WHERE property_id = ?;', [id]);
  if ((flatCount?.c || 0) > 0) {
    throw new Error('Cannot delete property with existing flats. Remove or archive flats first.');
  }
  const agCount = await db.getFirstAsync('SELECT COUNT(*) AS c FROM agreements WHERE property_id = ?;', [id]);
  if ((agCount?.c || 0) > 0) {
    throw new Error('Cannot delete property with historical rental agreements.');
  }
  await db.runAsync('DELETE FROM properties WHERE id = ?;', [id]);
}

export async function getFlats(propertyId = null, statusFilter = 'All') {
  const db = await getDatabase();
  const clauses = [];
  const params = [];
  if (propertyId) {
    clauses.push('f.property_id = ?');
    params.push(propertyId);
  }
  if (statusFilter && statusFilter !== 'All') {
    clauses.push('f.status = ?');
    params.push(statusFilter);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  return db.getAllAsync(
    `SELECT f.*, p.name AS property_name
     FROM flats f
     JOIN properties p ON p.id = f.property_id
     ${where}
     ORDER BY p.name ASC, f.flat_number ASC;`,
    params
  );
}

export async function saveFlat(data) {
  const db = await getDatabase();
  const now = new Date().toISOString();
  if (data.id) {
    await db.runAsync(
      `UPDATE flats SET property_id=?, flat_number=?, floor=?, block=?, bedrooms=?, bathrooms=?, furnishing=?, monthly_rent=?, expected_deposit=?, status=?, notes=?, updated_at=? WHERE id=?;`,
      [Number(data.property_id), data.flat_number.trim(), data.floor || '', data.block || '', Number(data.bedrooms) || 1, Number(data.bathrooms) || 1, data.furnishing || 'Semi-Furnished', Number(data.monthly_rent) || 0, Number(data.expected_deposit) || 0, data.status || 'Vacant', data.notes || '', now, data.id]
    );
    return data.id;
  }
  const res = await db.runAsync(
    `INSERT INTO flats (property_id, flat_number, floor, block, bedrooms, bathrooms, furnishing, monthly_rent, expected_deposit, status, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [Number(data.property_id), data.flat_number.trim(), data.floor || '', data.block || '', Number(data.bedrooms) || 1, Number(data.bathrooms) || 1, data.furnishing || 'Semi-Furnished', Number(data.monthly_rent) || 0, Number(data.expected_deposit) || 0, data.status || 'Vacant', data.notes || '', now, now]
  );
  return res.lastInsertRowId;
}

export async function deleteFlat(id) {
  const db = await getDatabase();
  const agCount = await db.getFirstAsync('SELECT COUNT(*) AS c FROM agreements WHERE flat_id = ?;', [id]);
  if ((agCount?.c || 0) > 0) {
    throw new Error('Cannot delete flat with historical rental agreements.');
  }
  await db.runAsync('DELETE FROM flats WHERE id = ?;', [id]);
}
