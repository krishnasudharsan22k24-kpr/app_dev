import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Stack, useFocusEffect } from 'expo-router';
import {
  AppModal,
  DatePickerField,
  Dropdown,
  EmptyState,
  PrimaryButton,
  ScreenContainer,
  SecondaryButton,
  StatusBadge,
  TextInputField,
} from '../../src/components';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../src/constants';
import { getAgreements, getFlats, getTenants, recordDepositTransaction, saveAgreement } from '../../src/services';
import { formatDate, formatINR, getTodayISO } from '../../src/utils';

export default function AgreementsScreen() {
  const [agreements, setAgreements] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [flats, setFlats] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [depositModal, setDepositModal] = useState(null);
  const [depositAmount, setDepositAmount] = useState('');
  const [form, setForm] = useState({
    tenant_id: '',
    property_id: '',
    flat_id: '',
    start_date: getTodayISO(),
    end_date: '',
    monthly_rent: '',
    security_deposit: '',
    due_day: '5',
    status: 'Active',
  });

  const load = useCallback(async () => {
    const [a, t, f] = await Promise.all([getAgreements(), getTenants(), getFlats()]);
    setAgreements(a);
    setTenants(t);
    setFlats(f);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleSave = async () => {
    if (!form.tenant_id || !form.flat_id || !form.monthly_rent) {
      Alert.alert('Validation', 'Select tenant, flat, and enter monthly rent.');
      return;
    }
    try {
      await saveAgreement({
        ...form,
        end_date: form.end_date || form.start_date,
      });
      setModalVisible(false);
      load();
    } catch (e) {
      Alert.alert('Agreement Error', e.message);
    }
  };

  const handleDeposit = async () => {
    try {
      await recordDepositTransaction({ agreement_id: depositModal.id, tx_type: 'Received', amount: depositAmount });
      setDepositModal(null);
      setDepositAmount('');
      load();
    } catch (e) {
      Alert.alert('Deposit Error', e.message);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Agreements & Deposits' }} />
      <ScreenContainer edges={['bottom']}>
        <PrimaryButton title="New Agreement" icon="add" onPress={() => setModalVisible(true)} fullWidth />

        {agreements.length === 0 ? (
          <EmptyState icon="document-text-outline" title="No agreements yet" message="Create a rental agreement to link a tenant to a flat." />
        ) : (
          agreements.map((a) => (
            <View key={a.id} style={styles.card}>
              <View style={styles.topRow}>
                <Text style={styles.code}>{a.agreement_code}</Text>
                <StatusBadge label={a.status} variant={a.status === 'Active' ? 'success' : 'neutral'} />
              </View>
              <Text style={styles.name}>{a.tenant_name}</Text>
              <Text style={styles.sub}>{a.property_name} • Flat {a.flat_number}</Text>
              <Text style={styles.meta}>
                {formatDate(a.start_date)} → {formatDate(a.end_date)} • Rent: {formatINR(a.monthly_rent)}
              </Text>
              <Text style={styles.meta}>
                Deposit Held: {formatINR((a.deposit_received || 0) - (a.deposit_refunded || 0) - (a.deposit_deducted || 0))} / {formatINR(a.security_deposit)}
              </Text>
              <SecondaryButton title="Record Deposit Received" onPress={() => setDepositModal(a)} />
            </View>
          ))
        )}

        <AppModal visible={modalVisible} title="New Rental Agreement" onClose={() => setModalVisible(false)}>
          <Dropdown label="Tenant *" value={form.tenant_id} options={tenants.map((t) => ({ label: t.full_name, value: t.id }))} onSelect={(v) => setForm({ ...form, tenant_id: v })} />
          <Dropdown
            label="Flat *"
            value={form.flat_id}
            options={flats.map((f) => ({ label: `${f.property_name} - Flat ${f.flat_number} (${f.status})`, value: f.id }))}
            onSelect={(v) => {
              const found = flats.find((f) => f.id === v);
              setForm({ ...form, flat_id: v, property_id: found?.property_id || '', monthly_rent: String(found?.monthly_rent || ''), security_deposit: String(found?.expected_deposit || '') });
            }}
          />
          <DatePickerField label="Start Date" value={form.start_date} onChange={(v) => setForm({ ...form, start_date: v })} />
          <DatePickerField label="End Date" value={form.end_date} onChange={(v) => setForm({ ...form, end_date: v })} />
          <TextInputField label="Monthly Rent (INR) *" keyboardType="numeric" value={form.monthly_rent} onChangeText={(v) => setForm({ ...form, monthly_rent: v })} />
          <TextInputField label="Security Deposit (INR)" keyboardType="numeric" value={form.security_deposit} onChangeText={(v) => setForm({ ...form, security_deposit: v })} />
          <PrimaryButton title="Create Agreement" onPress={handleSave} fullWidth />
        </AppModal>

        <AppModal visible={!!depositModal} title="Record Deposit Receipt" onClose={() => setDepositModal(null)}>
          <TextInputField label="Amount Received (INR)" keyboardType="numeric" value={depositAmount} onChangeText={setDepositAmount} placeholder="e.g. 25000" />
          <PrimaryButton title="Save Deposit" onPress={handleDeposit} fullWidth />
        </AppModal>
      </ScreenContainer>
    </>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md, gap: SPACING.xs + 2, borderWidth: 1, borderColor: COLORS.borderLight, ...SHADOWS.sm },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  code: { ...TYPOGRAPHY.small, fontWeight: '700' },
  name: { ...TYPOGRAPHY.h3 },
  sub: { ...TYPOGRAPHY.caption },
  meta: { ...TYPOGRAPHY.body, fontSize: 13 },
});
