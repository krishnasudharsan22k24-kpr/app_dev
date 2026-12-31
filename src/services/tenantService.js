import { getDatabase } from '../database';

export async function getTenants({ search = '', status = 'All', propertyId = null } = {}) {
  const db = await getDatabase();
  const clauses = [];
  const params = [];
  const trimmed = search.trim();

  if (trimmed) {
    clauses.push('(t.full_name LIKE ? OR t.phone LIKE ?)');
    params.push(`%${trimmed}%`, `%${trimmed}%`);
  }
  if (status && status !== 'All') {
    clauses.push('t.status = ?');
    params.push(status);
  }
  if (propertyId) {
    clauses.push('t.property_id = ?');
    params.push(propertyId);
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  return db.getAllAsync(
    `SELECT t.*, p.name AS property_name, f.flat_number, f.monthly_rent AS flat_rent
     FROM tenants t
     LEFT JOIN properties p ON p.id = t.property_id
     LEFT JOIN flats f ON f.id = t.flat_id
     ${where}
     ORDER BY t.created_at DESC;`,
    params
  );
}

export async function saveTenant(data) {
  const db = await getDatabase();
  const now = new Date().toISOString();
  if (data.id) {
    await db.runAsync(
      `UPDATE tenants SET full_name=?, photo_uri=?, phone=?, email=?, permanent_address=?, emergency_contact_name=?, emergency_contact_phone=?, property_id=?, flat_id=?, status=?, notes=?, updated_at=? WHERE id=?;`,
      [data.full_name.trim(), data.photo_uri || '', data.phone.trim(), data.email || '', data.permanent_address || '', data.emergency_contact_name || '', data.emergency_contact_phone || '', data.property_id || null, data.flat_id || null, data.status || 'Active', data.notes || '', now, data.id]
    );
    return data.id;
  }
  const res = await db.runAsync(
    `INSERT INTO tenants (full_name, photo_uri, phone, email, permanent_address, emergency_contact_name, emergency_contact_phone, property_id, flat_id, status, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [data.full_name.trim(), data.photo_uri || '', data.phone.trim(), data.email || '', data.permanent_address || '', data.emergency_contact_name || '', data.emergency_contact_phone || '', data.property_id || null, data.flat_id || null, data.status || 'Active', data.notes || '', now, now]
  );
  return res.lastInsertRowId;
}

export async function getTenantHistory(tenantId) {
  const db = await getDatabase();
  const agreements = await db.getAllAsync(
    `SELECT a.*, p.name AS property_name, f.flat_number
     FROM agreements a
     JOIN properties p ON p.id = a.property_id
     JOIN flats f ON f.id = a.flat_id
     WHERE a.tenant_id = ?
     ORDER BY a.start_date DESC;`,
    [tenantId]
  );
  const payments = await db.getAllAsync(
    `SELECT pay.*, b.billing_month, r.receipt_number
     FROM payments pay
     JOIN rent_bills b ON b.id = pay.bill_id
     LEFT JOIN receipts r ON r.payment_id = pay.id
     WHERE pay.tenant_id = ?
     ORDER BY pay.payment_date DESC;`,
    [tenantId]
  );
  return { agreements, payments };
}
