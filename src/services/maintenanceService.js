import { getDatabase } from '../database';

async function generateMaintenanceCode(db) {
  const year = new Date().getFullYear();
  const row = await db.getFirstAsync('SELECT COALESCE(MAX(id), 0) AS maxId FROM maintenance_requests;');
  return `MNT-${year}-${String((row?.maxId || 0) + 1).padStart(4, '0')}`;
}

export async function getMaintenanceRequests(statusFilter = 'All') {
  const db = await getDatabase();
  const where = statusFilter && statusFilter !== 'All' ? 'WHERE m.status = ?' : '';
  const params = statusFilter && statusFilter !== 'All' ? [statusFilter] : [];
  return db.getAllAsync(
    `SELECT m.*, p.name AS property_name, f.flat_number, t.full_name AS tenant_name
     FROM maintenance_requests m
     JOIN properties p ON p.id = m.property_id
     LEFT JOIN flats f ON f.id = m.flat_id
     LEFT JOIN tenants t ON t.id = m.tenant_id
     ${where}
     ORDER BY m.request_date DESC, m.id DESC;`,
    params
  );
}

export async function saveMaintenanceRequest(data) {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const actualCost = Number(data.actual_cost) || 0;
  let maintenanceId = data.id;

  await db.withTransactionAsync(async () => {
    if (data.id) {
      await db.runAsync(
        `UPDATE maintenance_requests SET property_id=?, flat_id=?, tenant_id=?, title=?, description=?, category=?, priority=?, status=?, technician_name=?, estimated_cost=?, actual_cost=?, request_date=?, completion_date=?, photo_uri=?, notes=?, updated_at=? WHERE id=?;`,
        [Number(data.property_id), data.flat_id || null, data.tenant_id || null, data.title.trim(), data.description || '', data.category || 'General', data.priority || 'Medium', data.status || 'Pending', data.technician_name || '', Number(data.estimated_cost) || 0, actualCost, data.request_date || now.split('T')[0], data.completion_date || '', data.photo_uri || '', data.notes || '', now, data.id]
      );
    } else {
      const code = await generateMaintenanceCode(db);
      const res = await db.runAsync(
        `INSERT INTO maintenance_requests (request_code, property_id, flat_id, tenant_id, title, description, category, priority, status, technician_name, estimated_cost, actual_cost, request_date, completion_date, photo_uri, notes, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [code, Number(data.property_id), data.flat_id || null, data.tenant_id || null, data.title.trim(), data.description || '', data.category || 'General', data.priority || 'Medium', data.status || 'Pending', data.technician_name || '', Number(data.estimated_cost) || 0, actualCost, data.request_date || now.split('T')[0], data.completion_date || '', data.photo_uri || '', data.notes || '', now, now]
      );
      maintenanceId = res.lastInsertRowId;
    }

    // Sync actual maintenance cost to expenses without double counting (UNIQUE maintenance_id)
    if (actualCost > 0) {
      const existingExp = await db.getFirstAsync('SELECT id FROM expenses WHERE maintenance_id = ?;', [maintenanceId]);
      if (existingExp) {
        await db.runAsync(
          `UPDATE expenses SET property_id=?, flat_id=?, amount=?, expense_date=?, description=?, updated_at=? WHERE id=?;`,
          [Number(data.property_id), data.flat_id || null, actualCost, data.completion_date || data.request_date || now.split('T')[0], `Maintenance: ${data.title.trim()}`, now, existingExp.id]
        );
      } else {
        const expCode = `EXP-MNT-${maintenanceId}`;
        const expRes = await db.runAsync(
          `INSERT INTO expenses (expense_code, property_id, flat_id, maintenance_id, category, amount, expense_date, payment_method, description, notes, created_at, updated_at)
           VALUES (?, ?, ?, ?, 'Maintenance', ?, ?, 'Cash', ?, ?, ?, ?);`,
          [expCode, Number(data.property_id), data.flat_id || null, maintenanceId, actualCost, data.completion_date || data.request_date || now.split('T')[0], `Maintenance: ${data.title.trim()}`, data.notes || '', now, now]
        );
        await db.runAsync('UPDATE maintenance_requests SET expense_id = ? WHERE id = ?;', [expRes.lastInsertRowId, maintenanceId]);
      }
    }
  });

  return maintenanceId;
}
