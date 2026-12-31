import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getDatabase } from '../database';
import { formatDate, formatINR } from '../utils';

export async function configureNotifications() {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('rent-reminders', {
        name: 'Rent Reminders',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

export async function scheduleRentReminder(bill) {
  const granted = await configureNotifications();
  if (!granted) return null;

  const title = `Rent Due: ${bill.tenant_name} (Flat ${bill.flat_number})`;
  const body = `Outstanding ${formatINR(bill.balance)} due on ${formatDate(bill.due_date)}.`;

  const triggerDate = new Date(bill.due_date);
  triggerDate.setHours(9, 0, 0, 0);
  if (triggerDate.getTime() <= Date.now()) {
    triggerDate.setTime(Date.now() + 60 * 1000);
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: { title, body, data: { billId: bill.id } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
  });

  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO notification_logs (bill_id, agreement_id, notification_id, title, body, scheduled_for, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 'Scheduled', ?);`,
    [bill.id, bill.agreement_id, notificationId, title, body, triggerDate.toISOString(), new Date().toISOString()]
  );

  return notificationId;
}

export async function cancelRemindersForBill(billId) {
  const db = await getDatabase();
  const rows = await db.getAllAsync(
    `SELECT notification_id FROM notification_logs WHERE bill_id = ? AND status = 'Scheduled';`,
    [billId]
  );
  for (const r of rows) {
    if (r.notification_id) {
      try {
        await Notifications.cancelScheduledNotificationAsync(r.notification_id);
      } catch {}
    }
  }
  await db.runAsync(
    `UPDATE notification_logs SET status = 'Cancelled' WHERE bill_id = ? AND status = 'Scheduled';`,
    [billId]
  );
}
