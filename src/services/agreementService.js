import { getDatabase } from '../database';

async function generateAgreementCode(db) {
  const year = new Date().getFullYear();
  const row = await db.getFirstAsync('SELECT COALESCE(MAX(id), 0) AS maxId FROM agreements;');
  const seq = String((row?.maxId || 0) + 1).padStart(4, '0');
  return `AGR-${year}-${seq}`;
}

export async function getAgreements(statusFilter = 'All') {
  const db = await getDatabase();
  const where = statusFilter && statusFilter !== 'All' ? 'WHERE a.status = ?' : '';
  const params = statusFilter && statusFilter !== 'All' ? [statusFilter] : [];

  return db.getAllAsync(
    `SELECT a.*, t.full_name AS tenant_name, p.name AS property_name, f.flat_number,
       COALESCE((SELECT SUM(CASE WHEN d.tx_type = 'Received' THEN d.amount ELSE 0 END) FROM security_deposit_transactions d WHERE d.agreement_id = a.id), 0) AS deposit_received,
       COALESCE((SELECT SUM(CASE WHEN d.tx_type = 'Refunded' THEN d.amount ELSE 0 END) FROM security_deposit_transactions d WHERE d.agreement_id = a.id), 0) AS deposit_refunded,
       COALESCE((SELECT SUM(CASE WHEN d.tx_type = 'Deduction' THEN d.amount ELSE 0 END) FROM security_deposit_transactions d WHERE d.agreement_id = a.id), 0) AS deposit_deducted
     FROM agreements a
     JOIN tenants t ON t.id = a.tenant_id
     JOIN properties p ON p.id = a.property_id
     JOIN flats f ON f.id = a.flat_id
     ${where}
     ORDER BY a.created_at DESC;`,
    params
  );
}

export async function saveAgreement(data) {
  const db = await getDatabase();
  const now = new Date().toISOString();

  // Prevent overlapping active agreements on the same flat
  if (data.status === 'Active') {
    const conflict = await db.getFirstAsync(
      `SELECT id FROM agreements WHERE flat_id = ? AND status = 'Active' AND id != ?;`,
      [Number(data.flat_id), Number(data.id || 0)]
    );
    if (conflict) {
      throw new Error('This flat already has an active rental agreement. Terminate or expire it first.');
    }
  }

  let agreementId = data.id;
  await db.withTransactionAsync(async () => {
    if (data.id) {
      await db.runAsync(
        `UPDATE agreements SET tenant_id=?, property_id=?, flat_id=?, start_date=?, end_date=?, monthly_rent=?, security_deposit=?, due_day=?, terms=?, notes=?, status=?, updated_at=? WHERE id=?;`,
        [Number(data.tenant_id), Number(data.property_id), Number(data.flat_id), data.start_date, data.end_date, Number(data.monthly_rent) || 0, Number(data.security_deposit) || 0, Number(data.due_day) || 5, data.terms || '', data.notes || '', data.status || 'Active', now, data.id]
      );
    } else {
      const code = await generateAgreementCode(db);
      const res = await db.runAsync(
        `INSERT INTO agreements (agreement_code, tenant_id, property_id, flat_id, start_date, end_date, monthly_rent, security_deposit, due_day, terms, notes, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [code, Number(data.tenant_id), Number(data.property_id), Number(data.flat_id), data.start_date, data.end_date, Number(data.monthly_rent) || 0, Number(data.security_deposit) || 0, Number(data.due_day) || 5, data.terms || '', data.notes || '', data.status || 'Active', now, now]
      );
      agreementId = res.lastInsertRowId;
    }

    // Automatically sync flat occupancy and tenant assignment
    if (data.status === 'Active') {
      await db.runAsync(`UPDATE flats SET status = 'Occupied', updated_at = ? WHERE id = ?;`, [now, Number(data.flat_id)]);
      await db.runAsync(`UPDATE tenants SET property_id = ?, flat_id = ?, status = 'Active', updated_at = ? WHERE id = ?;`, [Number(data.property_id), Number(data.flat_id), now, Number(data.tenant_id)]);
    } else if (data.status === 'Terminated' || data.status === 'Expired') {
      await db.runAsync(`UPDATE flats SET status = 'Vacant', updated_at = ? WHERE id = ?;`, [now, Number(data.flat_id)]);
    }
  });

  return agreementId;
}

export async function recordDepositTransaction({ agreement_id, tx_type, amount, tx_date, payment_method = 'UPI', reference_no = '', notes = '' }) {
  const db = await getDatabase();
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error('Deposit amount must be greater than zero.');
  }
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO security_deposit_transactions (agreement_id, tx_type, amount, tx_date, payment_method, reference_no, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
    [Number(agreement_id), tx_type, numericAmount, tx_date || now.split('T')[0], payment_method, reference_no, notes, now]
  );
}

export async function getDepositTransactions(agreementId) {
  const db = await getDatabase();
  return db.getAllAsync(
    'SELECT * FROM security_deposit_transactions WHERE agreement_id = ? ORDER BY tx_date DESC, id DESC;',
    [agreementId]
  );
}
