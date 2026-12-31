import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Stack, useFocusEffect } from 'expo-router';
import {
  AppModal,
  Dropdown,
  EmptyState,
  PrimaryButton,
  ScreenContainer,
  SearchBar,
  TextInputField,
} from '../../src/components';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../src/constants';
import { getExpenses, getProperties, saveExpense } from '../../src/services';
import { formatDate, formatINR, getTodayISO } from '../../src/utils';

const CATEGORIES = ['Property Tax', 'Insurance', 'Electricity', 'Water', 'Cleaning', 'Security', 'Repairs', 'Painting', 'Plumbing', 'Electrical', 'Maintenance', 'Administration', 'Other'].map((c) => ({ label: c, value: c }));

export default function ExpensesScreen() {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState([]);
  const [properties, setProperties] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState({ property_id: '', category: 'Other', amount: '', expense_date: getTodayISO(), description: '' });

  const load = useCallback(async () => {
    const [e, p] = await Promise.all([getExpenses({ search: query }), getProperties()]);
    setItems(e);
    setProperties(p);
  }, [query]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleSave = async () => {
    if (!form.amount || Number(form.amount) <= 0) {
      Alert.alert('Validation', 'Enter a valid expense amount.');
      return;
    }
    await saveExpense(form);
    setModalVisible(false);
    setForm({ property_id: '', category: 'Other', amount: '', expense_date: getTodayISO(), description: '' });
    load();
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Expenses' }} />
      <ScreenContainer edges={['bottom']}>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search expenses..." />
        <PrimaryButton title="Add Expense" icon="add" onPress={() => setModalVisible(true)} fullWidth />

        {items.length === 0 ? (
          <EmptyState icon="receipt-outline" title="No expenses recorded" message="Track property bills, taxes, repairs, and upkeep." />
        ) : (
          items.map((e) => (
            <View key={e.id} style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.title}>{e.category}</Text>
                <Text style={styles.amount}>{formatINR(e.amount)}</Text>
              </View>
              <Text style={styles.sub}>{e.description || '—'} • {formatDate(e.expense_date)}</Text>
              {e.property_name ? <Text style={styles.sub}>{e.property_name}</Text> : null}
            </View>
          ))
        )}

        <AppModal visible={modalVisible} title="Add Expense" onClose={() => setModalVisible(false)}>
          <Dropdown label="Property (Optional)" value={form.property_id} options={properties.map((p) => ({ label: p.name, value: p.id }))} onSelect={(v) => setForm({ ...form, property_id: v })} />
          <Dropdown label="Category" value={form.category} options={CATEGORIES} onSelect={(v) => setForm({ ...form, category: v })} />
          <TextInputField label="Amount (INR) *" keyboardType="numeric" value={form.amount} onChangeText={(v) => setForm({ ...form, amount: v })} />
          <TextInputField label="Description" value={form.description} onChangeText={(v) => setForm({ ...form, description: v })} placeholder="e.g. Monthly water bill" />
          <PrimaryButton title="Save Expense" onPress={handleSave} fullWidth />
        </AppModal>
      </ScreenContainer>
    </>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md, gap: SPACING.xs, borderWidth: 1, borderColor: COLORS.borderLight, ...SHADOWS.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { ...TYPOGRAPHY.h3 },
  amount: { ...TYPOGRAPHY.h3, color: COLORS.danger },
  sub: { ...TYPOGRAPHY.caption },
});
