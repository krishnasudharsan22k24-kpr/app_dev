import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  AppModal,
  Dropdown,
  EmptyState,
  PaymentCard,
  PrimaryButton,
  ScreenContainer,
  SearchBar,
  SecondaryButton,
  TextInputField,
} from '../../src/components';
import { SPACING } from '../../src/constants';
import {
  cancelRemindersForBill,
  generateAndShareReceipt,
  generateMonthlyRentBills,
  getRentBills,
  recordPayment,
  scheduleRentReminder,
} from '../../src/services';

const PAYMENT_METHODS = [
  { label: 'UPI', value: 'UPI' },
  { label: 'Cash', value: 'Cash' },
  { label: 'Bank Transfer', value: 'Bank Transfer' },
  { label: 'Other', value: 'Other' },
];

export default function PaymentsScreen() {
  const [query, setQuery] = useState('');
  const [bills, setBills] = useState([]);
  const [selectedBill, setSelectedBill] = useState(null);
  const [payForm, setPayForm] = useState({ amount: '', payment_method: 'UPI', reference_no: '' });

  const load = useCallback(async () => {
    try {
      const rows = await getRentBills({ search: query });
      setBills(rows);
    } catch {}
  }, [query]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const handleGenerateBills = async () => {
    try {
      const res = await generateMonthlyRentBills();
      Alert.alert('Bills Generated', `Created ${res.created} bill(s) for ${res.billingMonth}.`);
      load();
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  const handleRecordPayment = async () => {
    if (!selectedBill) return;
    try {
      const paymentId = await recordPayment({
        bill_id: selectedBill.id,
        amount: payForm.amount,
        payment_method: payForm.payment_method,
        reference_no: payForm.reference_no,
      });

      const remaining = Number(selectedBill.balance) - Number(payForm.amount);
      if (remaining <= 0.01) {
        await cancelRemindersForBill(selectedBill.id);
      }

      setSelectedBill(null);
      setPayForm({ amount: '', payment_method: 'UPI', reference_no: '' });
      await load();

      Alert.alert('Payment Saved', 'Would you like to generate and share the PDF receipt?', [
        { text: 'Later', style: 'cancel' },
        { text: 'Share PDF', onPress: () => generateAndShareReceipt(paymentId).catch((e) => Alert.alert('PDF Error', e.message)) },
      ]);
    } catch (e) {
      Alert.alert('Payment Error', e.message);
    }
  };

  return (
    <ScreenContainer>
      <SearchBar value={query} onChangeText={setQuery} placeholder="Search bills or tenants..." />
      <PrimaryButton title="Generate Monthly Rent Bills" icon="receipt-outline" onPress={handleGenerateBills} fullWidth />

      {bills.length === 0 ? (
        <EmptyState
          icon="wallet-outline"
          title="No rent bills yet"
          message="Create an active rental agreement, then tap Generate Monthly Rent Bills."
        />
      ) : (
        bills.map((b) => (
          <View key={b.id} style={styles.billWrap}>
            <PaymentCard
              tenantName={b.tenant_name}
              propertyLabel={`${b.property_name} • Flat ${b.flat_number} (${b.billing_month})`}
              amount={b.balance > 0 ? b.balance : b.amount_paid}
              date={b.due_date}
              status={b.status}
              statusVariant={b.status === 'Paid' ? 'success' : b.status === 'Overdue' ? 'danger' : 'warning'}
              onPress={() => {
                if (b.status !== 'Paid') {
                  setSelectedBill(b);
                  setPayForm({ amount: String(b.balance), payment_method: 'UPI', reference_no: '' });
                }
              }}
            />
            {b.status !== 'Paid' ? (
              <SecondaryButton
                title="Schedule Due Reminder"
                icon="notifications-outline"
                onPress={() =>
                  scheduleRentReminder(b)
                    .then((id) => Alert.alert('Reminder', id ? 'Local reminder scheduled.' : 'Enable notification permissions in Android settings.'))
                    .catch((e) => Alert.alert('Error', e.message))
                }
              />
            ) : null}
          </View>
        ))
      )}

      <AppModal visible={!!selectedBill} title="Record Payment" onClose={() => setSelectedBill(null)}>
        <TextInputField label="Amount (INR) *" keyboardType="numeric" value={payForm.amount} onChangeText={(v) => setPayForm({ ...payForm, amount: v })} />
        <Dropdown label="Payment Method" value={payForm.payment_method} options={PAYMENT_METHODS} onSelect={(v) => setPayForm({ ...payForm, payment_method: v })} />
        <TextInputField label="Transaction / Ref #" value={payForm.reference_no} onChangeText={(v) => setPayForm({ ...payForm, reference_no: v })} placeholder="Optional reference" />
        <PrimaryButton title="Save Payment" onPress={handleRecordPayment} fullWidth />
      </AppModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  billWrap: { gap: SPACING.xs + 2 },
});
