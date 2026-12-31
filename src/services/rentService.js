import { getDatabase } from '../database';

function getCurrentBillingMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export async function generateMonthlyRentBills(billingMonth = getCurrentBillingMonth()) {
  const db = await getDatabase();
  const activeAgreements = await db.getAllAsync(
    `SELECT * FROM agreements WHERE status = 'Active';`
  );
  const now = new Date().toISOString();
  let created = 0;

  for (const ag of activeAgreements) {
    const existing = await db.getFirstAsync(
      'SELECT id FROM rent_bills WHERE agreement_id = ? AND billing_month = ?;',
      [ag.id, billingMonth]
    );
    if (existing) continue;

    const [year, month] = billingMonth.split('-').map(Number);
    const dueDay = Math.min(Math.max(Number(ag.due_day) || 5, 1), 28);
    const dueDate = `${year}-${String(month).padStart(2, '0')}-${String(dueDay).padStart(2, '0')}`;
    const today = now.split('T')[0];
    const status = dueDate < today ? 'Overdue' : 'Pending';
    const billCode = `BILL-${billingMonth.replace('-', '')}-${ag.id}`;

    await db.runAsync(
      `INSERT INTO rent_bills (bill_code, agreement_id, tenant_id, property_id, flat_id, billing_month, expected_rent, due_date, amount_paid, balance, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?);`,
      [billCode, ag.id, ag.tenant_id, ag.property_id, ag.flat_id, billingMonth, ag.monthly_rent, dueDate, ag.monthly_rent, status, now, now]
    );
    created += 1;
  }

  return { created, billingMonth };
}

export async function getRentBills({ status = 'All', search = '' } = {}) {
  const db = await getDatabase();
  const clauses = [];
  const params = [];

  if (status && status !== 'All') {
    clauses.push('b.status = ?');
    params.push(status);
  }
  if (search.trim()) {
    clauses.push('(t.full_name LIKE ? OR p.name LIKE ? OR f.flat_number LIKE ? OR b.billing_month LIKE ?)');
    const q = `%${search.trim()}%`;
    params.push(q, q, q, q);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

  return db.getAllAsync(
    `SELECT b.*, t.full_name AS tenant_name, t.phone AS tenant_phone, p.name AS property_name, f.flat_number
     FROM rent_bills b
     JOIN tenants t ON t.id = b.tenant_id
     JOIN properties p ON p.id = b.property_id
     JOIN flats f ON f.id = b.flat_id
     ${where}
     ORDER BY b.billing_month DESC, b.due_date ASC;`,
    params
  );
}

export async function recordPayment({ bill_id, amount, payment_date, payment_method = 'UPI', transaction_id = '', reference_no = '', notes = '' }) {
  const db = await getDatabase();
  const payAmount = Number(amount);
  if (!Number.isFinite(payAmount) || payAmount <= 0) {
    throw new Error('Payment amount must be greater than zero.');
  }

  const now = new Date().toISOString();
  let paymentId = null;

  await db.withTransactionAsync(async () => {
    const bill = await db.getFirstAsync('SELECT * FROM rent_bills WHERE id = ?;', [bill_id]);
    if (!bill) throw new Error('Rent bill not found.');

    const remaining = Number(bill.expected_rent) - Number(bill.amount_paid);
    if (payAmount > remaining + 0.001) {
      throw new Error(`Payment exceeds outstanding balance of ₹${remaining.toFixed(2)}.`);
    }

    const res = await db.runAsync(
      `INSERT INTO payments (bill_id, agreement_id, tenant_id, property_id, flat_id, amount, payment_date, payment_method, transaction_id, reference_no, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [bill.id, bill.agreement_id, bill.tenant_id, bill.property_id, bill.flat_id, payAmount, payment_date || now.split('T')[0], payment_method, transaction_id, reference_no, notes, now]
    );
    paymentId = res.lastInsertRowId;

    const newPaid = Number(bill.amount_paid) + payAmount;
    const newBalance = Math.max(0, Number(bill.expected_rent) - newPaid);
    let newStatus = 'Partially Paid';
    if (newBalance <= 0.01) newStatus = 'Paid';
    else if (newPaid <= 0) newStatus = bill.due_date < now.split('T')[0] ? 'Overdue' : 'Pending';

    await db.runAsync(
      `UPDATE rent_bills SET amount_paid = ?, balance = ?, status = ?, updated_at = ? WHERE id = ?;`,
      [newPaid, newBalance, newStatus, now, bill.id]
    );
  });

  return paymentId;
}

export async function getPaymentsByBill(billId) {
  const db = await getDatabase();
  return db.getAllAsync(
    `SELECT pay.*, r.receipt_number, r.file_uri AS receipt_uri
     FROM payments pay
     LEFT JOIN receipts r ON r.payment_id = pay.id
     WHERE pay.bill_id = ?
     ORDER BY pay.payment_date DESC, pay.id DESC;`,
    [billId]
  );
}
