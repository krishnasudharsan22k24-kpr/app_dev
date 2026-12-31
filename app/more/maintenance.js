import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Stack, useFocusEffect } from 'expo-router';
import {
  AppModal,
  Dropdown,
  EmptyState,
  PrimaryButton,
  ScreenContainer,
  StatusBadge,
  TextInputField,
} from '../../src/components';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../src/constants';
import { getMaintenanceRequests, getProperties, saveMaintenanceRequest } from '../../src/services';
import { formatINR } from '../../src/utils';

const CATEGORIES = ['Plumbing', 'Electrical', 'Painting', 'Cleaning', 'Carpentry', 'AC', 'Water', 'Structural', 'Pest Control', 'Appliances', 'General'].map((c) => ({ label: c, value: c }));
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'].map((p) => ({ label: p, value: p }));
const STATUSES = ['Pending', 'In Progress', 'Completed', 'Cancelled'].map((s) => ({ label: s, value: s }));

export default function MaintenanceScreen() {
  const [items, setItems] = useState([]);
  const [properties, setProperties] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState({ property_id: '', title: '', category: 'General', priority: 'Medium', status: 'Pending', technician_name: '', estimated_cost: '', actual_cost: '' });

  const load = useCallback(async () => {
    const [m, p] = await Promise.all([getMaintenanceRequests(), getProperties()]);
    setItems(m);
    setProperties(p);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleSave = async () => {
    if (!form.property_id || !form.title.trim()) {
      Alert.alert('Validation', 'Select a property and enter a complaint title.');
      return;
    }
    await saveMaintenanceRequest(form);
    setModalVisible(false);
    setForm({ property_id: '', title: '', category: 'General', priority: 'Medium', status: 'Pending', technician_name: '', estimated_cost: '', actual_cost: '' });
    load();
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Maintenance' }} />
      <ScreenContainer edges={['bottom']}>
        <PrimaryButton title="New Maintenance Request" icon="add" onPress={() => setModalVisible(true)} fullWidth />

        {items.length === 0 ? (
          <EmptyState icon="construct-outline" title="No requests yet" message="Track repairs, technicians, and actual costs (auto-synced to Expenses)." />
        ) : (
          items.map((m) => (
            <View key={m.id} style={styles.card}>
              <View style={styles.topRow}>
                <Text style={styles.title}>{m.title}</Text>
                <StatusBadge label={m.status} variant={m.status === 'Completed' ? 'success' : 'warning'} />
              </View>
              <Text style={styles.sub}>{m.property_name} • {m.category} • {m.priority}</Text>
              <Text style={styles.meta}>Est: {formatINR(m.estimated_cost)} • Actual: {formatINR(m.actual_cost)}</Text>
            </View>
          ))
        )}

        <AppModal visible={modalVisible} title="Maintenance Request" onClose={() => setModalVisible(false)}>
          <Dropdown label="Property *" value={form.property_id} options={properties.map((p) => ({ label: p.name, value: p.id }))} onSelect={(v) => setForm({ ...form, property_id: v })} />
          <TextInputField label="Complaint Title *" value={form.title} onChangeText={(v) => setForm({ ...form, title: v })} placeholder="e.g. Leaking kitchen tap" />
          <Dropdown label="Category" value={form.category} options={CATEGORIES} onSelect={(v) => setForm({ ...form, category: v })} />
          <Dropdown label="Priority" value={form.priority} options={PRIORITIES} onSelect={(v) => setForm({ ...form, priority: v })} />
          <Dropdown label="Status" value={form.status} options={STATUSES} onSelect={(v) => setForm({ ...form, status: v })} />
          <TextInputField label="Technician" value={form.technician_name} onChangeText={(v) => setForm({ ...form, technician_name: v })} />
          <TextInputField label="Estimated Cost (INR)" keyboardType="numeric" value={form.estimated_cost} onChangeText={(v) => setForm({ ...form, estimated_cost: v })} />
          <TextInputField label="Actual Cost (INR)" keyboardType="numeric" value={form.actual_cost} onChangeText={(v) => setForm({ ...form, actual_cost: v })} helperText="Actual cost syncs to Expenses once without double counting." />
          <PrimaryButton title="Save Request" onPress={handleSave} fullWidth />
        </AppModal>
      </ScreenContainer>
    </>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md, gap: SPACING.xs, borderWidth: 1, borderColor: COLORS.borderLight, ...SHADOWS.sm },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { ...TYPOGRAPHY.h3, flex: 1 },
  sub: { ...TYPOGRAPHY.caption },
  meta: { ...TYPOGRAPHY.bodyMedium, fontSize: 13 },
});
