import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { getDatabase } from '../database';
import { formatDate, formatINR } from '../utils';
import { getLandlordProfile } from './settingsService';

async function nextReceiptNumber(db) {
  const year = new Date().getFullYear();
  const row = await db.getFirstAsync('SELECT COALESCE(MAX(id), 0) AS maxId FROM receipts;');
  const seq = String((row?.maxId || 0) + 1).padStart(6, '0');
  return `RR-${year}-${seq}`;
}

export async function generateAndShareReceipt(paymentId) {
  const db = await getDatabase();
  const payment = await db.getFirstAsync(
    `SELECT pay.*, b.billing_month, b.expected_rent, b.amount_paid AS bill_paid, b.balance AS bill_balance,
            t.full_name AS tenant_name, t.phone AS tenant_phone,
            p.name AS property_name, p.address AS property_address, f.flat_number
     FROM payments pay
     JOIN rent_bills b ON b.id = pay.bill_id
     JOIN tenants t ON t.id = pay.tenant_id
     JOIN properties p ON p.id = pay.property_id
     JOIN flats f ON f.id = pay.flat_id
     WHERE pay.id = ?;`,
    [paymentId]
  );
  if (!payment) throw new Error('Payment record not found.');

  const landlord = await getLandlordProfile();
  let receipt = await db.getFirstAsync('SELECT * FROM receipts WHERE payment_id = ?;', [paymentId]);
  const receiptNumber = receipt?.receipt_number || (await nextReceiptNumber(db));

  const html = `
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: Arial, sans-serif; color: #142B4A; padding: 32px; }
          .header { border-bottom: 3px solid #142B4A; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; }
          .brand { font-size: 26px; font-weight: bold; color: #142B4A; }
          .meta { text-align: right; font-size: 12px; color: #5A6B82; }
          table { width: 100%; border-collapse: collapse; margin-top: 16px; }
          th, td { border: 1px solid #DCE3EC; padding: 10px; font-size: 13px; text-align: left; }
          th { background: #F5F7FA; color: #142B4A; }
          .total { font-weight: bold; background: #EAF0F7; }
          .footer { margin-top: 32px; font-size: 11px; color: #5A6B82; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">RentRoost</div>
            <div>${landlord.business_name || landlord.full_name || 'Landlord Rent Receipt'}</div>
            <div>${landlord.phone || ''} ${landlord.email ? '• ' + landlord.email : ''}</div>
          </div>
          <div class="meta">
            <div><strong>Receipt #:</strong> ${receiptNumber}</div>
            <div><strong>Date:</strong> ${formatDate(payment.payment_date)}</div>
            <div><strong>Billing Month:</strong> ${payment.billing_month}</div>
          </div>
        </div>
        <h3>Payment Details</h3>
        <table>
          <tr><th>Tenant</th><td>${payment.tenant_name} (${payment.tenant_phone || ''})</td></tr>
          <tr><th>Property / Flat</th><td>${payment.property_name} — Flat ${payment.flat_number}</td></tr>
          <tr><th>Payment Method</th><td>${payment.payment_method}</td></tr>
          <tr><th>Transaction / Ref #</th><td>${payment.transaction_id || payment.reference_no || '—'}</td></tr>
          <tr><th>Amount Received</th><td><strong>${formatINR(payment.amount, { showDecimals: true })}</strong></td></tr>
          <tr><th>Total Paid (This Bill)</th><td>${formatINR(payment.bill_paid, { showDecimals: true })}</td></tr>
          <tr class="total"><th>Remaining Balance</th><td>${formatINR(payment.bill_balance, { showDecimals: true })}</td></tr>
        </table>
        <div class="footer">
          Generated offline by RentRoost on ${formatDate(new Date())}. This is a computer-generated rent receipt.
        </div>
      </body>
    </html>
  `;

  const { uri } = await Print.printToFileAsync({ html });
  const now = new Date().toISOString();

  if (receipt) {
    await db.runAsync('UPDATE receipts SET file_uri = ?, generated_at = ? WHERE id = ?;', [uri, now, receipt.id]);
  } else {
    await db.runAsync(
      'INSERT INTO receipts (receipt_number, payment_id, bill_id, file_uri, generated_at) VALUES (?, ?, ?, ?, ?);',
      [receiptNumber, paymentId, payment.bill_id, uri, now]
    );
  }

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: `Share Receipt ${receiptNumber}` });
  }

  return { receiptNumber, uri };
}
