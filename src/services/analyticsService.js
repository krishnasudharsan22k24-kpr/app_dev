import { getDatabase } from '../database';

/**
 * Single source of truth for Dashboard & Reports financial calculations.
 * - Security deposits are NEVER counted as rental income.
 * - Only actual payments count as collected rent.
 * - Only actual expenses count toward total expenses (estimated maintenance costs excluded).
 * - Maintenance expenses are synced uniquely to `expenses` (no double counting).
 */
export async function getFinancialSummary({ month = null } = {}) {
  const db = await getDatabase();
  const monthFilter = month || `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;

  const rentRow = await db.getFirstAsync(
    `SELECT
       COALESCE(SUM(expected_rent), 0) AS expected_rent,
       COALESCE(SUM(amount_paid), 0) AS collected_rent,
       COALESCE(SUM(balance), 0) AS outstanding_rent,
       COALESCE(SUM(CASE WHEN status = 'Overdue' THEN balance ELSE 0 END), 0) AS overdue_rent
     FROM rent_bills
     WHERE billing_month = ?;`,
    [monthFilter]
  );

  const expRow = await db.getFirstAsync(
    `SELECT
       COALESCE(SUM(amount), 0) AS total_expenses,
       COALESCE(SUM(CASE WHEN maintenance_id IS NOT NULL THEN amount ELSE 0 END), 0) AS maintenance_expenses
     FROM expenses
     WHERE substr(expense_date, 1, 7) = ?;`,
    [monthFilter]
  );

  const depRow = await db.getFirstAsync(
    `SELECT
       COALESCE(SUM(CASE WHEN tx_type = 'Received' THEN amount ELSE 0 END), 0) -
       COALESCE(SUM(CASE WHEN tx_type IN ('Refunded', 'Deduction') THEN amount ELSE 0 END), 0) AS deposits_held
     FROM security_deposit_transactions;`
  );

  const counts = await db.getFirstAsync(
    `SELECT
       (SELECT COUNT(*) FROM properties) AS properties_count,
       (SELECT COUNT(*) FROM flats) AS flats_count,
       (SELECT COUNT(*) FROM tenants WHERE status = 'Active') AS active_tenants;`
  );

  const collected = Number(rentRow?.collected_rent || 0);
  const totalExpenses = Number(expRow?.total_expenses || 0);

  return {
    billingMonth: monthFilter,
    expectedRent: Number(rentRow?.expected_rent || 0),
    collectedRent: collected,
    outstandingRent: Number(rentRow?.outstanding_rent || 0),
    overdueRent: Number(rentRow?.overdue_rent || 0),
    depositsHeld: Math.max(0, Number(depRow?.deposits_held || 0)),
    totalExpenses,
    maintenanceExpenses: Number(expRow?.maintenance_expenses || 0),
    netRentalIncome: collected - totalExpenses,
    propertiesCount: Number(counts?.properties_count || 0),
    flatsCount: Number(counts?.flats_count || 0),
    activeTenants: Number(counts?.active_tenants || 0),
  };
}
