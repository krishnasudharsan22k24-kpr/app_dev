import { getDatabase } from '../database';

async function generateExpenseCode(db) {
  const year = new Date().getFullYear();
  const row = await db.getFirstAsync('SELECT COALESCE(MAX(id), 0) AS maxId FROM expenses;');
  return `EXP-${year}-${String((row?.maxId || 0) + 1).padStart(4, '0')}`;
}

export async function getExpenses({ category = 'All', search = '' } = {}) {
  const db = await getDatabase();
  const clauses = [];
  const params = [];

  if (category && category !== 'All') {
    clauses.push('e.category = ?');
    params.push(category);
  }
  if (search.trim()) {
    clauses.push('(e.description LIKE ? OR e.category LIKE ? OR p.name LIKE ?)');
    const q = `%${search.trim()}%`;
    params.push(q, q, q);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  return db.getAllAsync(
    `SELECT e.*, p.name AS property_name, f.flat_number
     FROM expenses e
     LEFT JOIN properties p ON p.id = e.property_id
     LEFT JOIN flats f ON f.id = e.flat_id
     ${where}
     ORDER BY e.expense_date DESC, e.id DESC;`,
    params
  );
}

export async function saveExpense(data) {
  const db = await getDatabase();
  const now = new Date().toISOString();
  if (data.id) {
    await db.runAsync(
      `UPDATE expenses SET property_id=?, flat_id=?, category=?, amount=?, expense_date=?, payment_method=?, description=?, receipt_uri=?, notes=?, updated_at=? WHERE id=?;`,
      [data.property_id || null, data.flat_id || null, data.category || 'Other', Number(data.amount) || 0, data.expense_date || now.split('T')[0], data.payment_method || 'UPI', data.description || '', data.receipt_uri || '', data.notes || '', now, data.id]
    );
    return data.id;
  }
  const code = await generateExpenseCode(db);
  const res = await db.runAsync(
    `INSERT INTO expenses (expense_code, property_id, flat_id, category, amount, expense_date, payment_method, description, receipt_uri, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [code, data.property_id || null, data.flat_id || null, data.category || 'Other', Number(data.amount) || 0, data.expense_date || now.split('T')[0], data.payment_method || 'UPI', data.description || '', data.receipt_uri || '', data.notes || '', now, now]
  );
  return res.lastInsertRowId;
}

export async function deleteExpense(id) {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM expenses WHERE id = ?;', [id]);
}
