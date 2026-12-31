import React, { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  AppModal,
  Dropdown,
  EmptyState,
  PrimaryButton,
  ScreenContainer,
  SearchBar,
  TenantCard,
  TextInputField,
} from '../../src/components';
import { getFlats, getTenants, saveTenant } from '../../src/services';
import { isValidIndianPhone } from '../../src/utils';

const STATUS_OPTIONS = [
  { label: 'Active', value: 'Active' },
  { label: 'Upcoming', value: 'Upcoming' },
  { label: 'Notice Period', value: 'Notice Period' },
  { label: 'Vacated', value: 'Vacated' },
  { label: 'Inactive', value: 'Inactive' },
];

export default function TenantsScreen() {
  const [query, setQuery] = useState('');
  const [tenants, setTenants] = useState([]);
  const [flats, setFlats] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState({ full_name: '', phone: '', email: '', flat_id: '', property_id: '', status: 'Active' });

  const load = useCallback(async () => {
    try {
      const [tRows, fRows] = await Promise.all([getTenants({ search: query }), getFlats()]);
      setTenants(tRows);
      setFlats(fRows);
    } catch {}
  }, [query]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const handleSave = async () => {
    if (!form.full_name.trim() || !isValidIndianPhone(form.phone)) {
      Alert.alert('Validation', 'Enter a valid full name and 10-digit Indian phone number.');
      return;
    }
    await saveTenant(form);
    setModalVisible(false);
    setForm({ full_name: '', phone: '', email: '', flat_id: '', property_id: '', status: 'Active' });
    load();
  };

  return (
    <ScreenContainer>
      <SearchBar value={query} onChangeText={setQuery} placeholder="Search tenants by name or phone..." />
      <PrimaryButton title="Add Tenant" icon="person-add-outline" onPress={() => setModalVisible(true)} fullWidth />

      {tenants.length === 0 ? (
        <EmptyState icon="people-outline" title="No tenants yet" message="Tap Add Tenant to register your first tenant." />
      ) : (
        tenants.map((t) => (
          <TenantCard
            key={t.id}
            name={t.full_name}
            propertyLabel={t.property_name ? `${t.property_name} • Flat ${t.flat_number || '-'}` : 'Unassigned'}
            phone={t.phone}
            rentAmount={t.flat_rent || 0}
            status={t.status}
            statusVariant={t.status === 'Active' ? 'success' : t.status === 'Vacated' ? 'neutral' : 'warning'}
          />
        ))
      )}

      <AppModal visible={modalVisible} title="Add Tenant" onClose={() => setModalVisible(false)}>
        <TextInputField label="Full Name *" value={form.full_name} onChangeText={(v) => setForm({ ...form, full_name: v })} placeholder="Tenant name" />
        <TextInputField label="Phone Number *" keyboardType="phone-pad" value={form.phone} onChangeText={(v) => setForm({ ...form, phone: v })} placeholder="10-digit mobile number" />
        <TextInputField label="Email" keyboardType="email-address" value={form.email} onChangeText={(v) => setForm({ ...form, email: v })} placeholder="optional@email.com" />
        <Dropdown
          label="Assign Flat"
          value={form.flat_id}
          options={flats.map((f) => ({ label: `${f.property_name} - Flat ${f.flat_number}`, value: f.id }))}
          onSelect={(v) => {
            const found = flats.find((f) => f.id === v);
            setForm({ ...form, flat_id: v, property_id: found?.property_id || '' });
          }}
        />
        <Dropdown label="Status" value={form.status} options={STATUS_OPTIONS} onSelect={(v) => setForm({ ...form, status: v })} />
        <PrimaryButton title="Save Tenant" onPress={handleSave} fullWidth />
      </AppModal>
    </ScreenContainer>
  );
}
