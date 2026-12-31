import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  AppModal,
  Dropdown,
  EmptyState,
  PrimaryButton,
  PropertyCard,
  ScreenContainer,
  SearchBar,
  SecondaryButton,
  TextInputField,
} from '../../src/components';
import { SPACING } from '../../src/constants';
import { getProperties, saveFlat, saveProperty } from '../../src/services';

const PROPERTY_TYPES = [
  { label: 'Apartment', value: 'Apartment' },
  { label: 'Independent House', value: 'Independent House' },
  { label: 'Villa', value: 'Villa' },
  { label: 'Commercial', value: 'Commercial' },
];

export default function PropertiesScreen() {
  const [query, setQuery] = useState('');
  const [properties, setProperties] = useState([]);
  const [propModal, setPropModal] = useState(false);
  const [flatModal, setFlatModal] = useState(false);
  const [propForm, setPropForm] = useState({ name: '', property_type: 'Apartment', address: '', city: '', state: '', floors: '1' });
  const [flatForm, setFlatForm] = useState({ property_id: '', flat_number: '', monthly_rent: '', expected_deposit: '', status: 'Vacant' });

  const load = useCallback(async () => {
    try {
      const rows = await getProperties(query);
      setProperties(rows);
    } catch {}
  }, [query]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const handleSaveProperty = async () => {
    if (!propForm.name.trim()) {
      Alert.alert('Validation', 'Please enter a property name.');
      return;
    }
    await saveProperty(propForm);
    setPropModal(false);
    setPropForm({ name: '', property_type: 'Apartment', address: '', city: '', state: '', floors: '1' });
    load();
  };

  const handleSaveFlat = async () => {
    if (!flatForm.property_id || !flatForm.flat_number.trim()) {
      Alert.alert('Validation', 'Select a property and enter a flat number.');
      return;
    }
    await saveFlat(flatForm);
    setFlatModal(false);
    setFlatForm({ property_id: '', flat_number: '', monthly_rent: '', expected_deposit: '', status: 'Vacant' });
    load();
  };

  return (
    <ScreenContainer>
      <SearchBar value={query} onChangeText={setQuery} placeholder="Search properties..." />

      <View style={styles.actions}>
        <PrimaryButton title="Add Property" icon="add" onPress={() => setPropModal(true)} style={styles.btn} />
        <SecondaryButton title="Add Flat" icon="home-outline" onPress={() => setFlatModal(true)} style={styles.btn} />
      </View>

      {properties.length === 0 ? (
        <EmptyState
          icon="business-outline"
          title="No properties yet"
          message="Tap Add Property to start managing your buildings and flats."
        />
      ) : (
        properties.map((p) => (
          <PropertyCard
            key={p.id}
            name={p.name}
            address={[p.address, p.city].filter(Boolean).join(', ')}
            unitsCount={Number(p.total_flats || 0)}
            occupiedCount={Number(p.occupied_flats || 0)}
            monthlyRent={Number(p.occupied_rent || 0)}
            status={Number(p.vacant_flats || 0) > 0 ? `${p.vacant_flats} Vacant` : 'Full'}
            statusVariant={Number(p.vacant_flats || 0) > 0 ? 'warning' : 'success'}
            onPress={() => {
              setFlatForm((prev) => ({ ...prev, property_id: p.id }));
              setFlatModal(true);
            }}
          />
        ))
      )}

      <AppModal visible={propModal} title="Add Property" onClose={() => setPropModal(false)}>
        <TextInputField label="Property Name *" value={propForm.name} onChangeText={(v) => setPropForm({ ...propForm, name: v })} placeholder="e.g. Green Park Residency" />
        <Dropdown label="Property Type" value={propForm.property_type} options={PROPERTY_TYPES} onSelect={(v) => setPropForm({ ...propForm, property_type: v })} />
        <TextInputField label="Address" value={propForm.address} onChangeText={(v) => setPropForm({ ...propForm, address: v })} placeholder="Street / area" />
        <TextInputField label="City" value={propForm.city} onChangeText={(v) => setPropForm({ ...propForm, city: v })} placeholder="e.g. Coimbatore" />
        <PrimaryButton title="Save Property" onPress={handleSaveProperty} fullWidth />
      </AppModal>

      <AppModal visible={flatModal} title="Add Flat" onClose={() => setFlatModal(false)}>
        <Dropdown
          label="Property *"
          value={flatForm.property_id}
          options={properties.map((p) => ({ label: p.name, value: p.id }))}
          onSelect={(v) => setFlatForm({ ...flatForm, property_id: v })}
        />
        <TextInputField label="Flat Number *" value={flatForm.flat_number} onChangeText={(v) => setFlatForm({ ...flatForm, flat_number: v })} placeholder="e.g. 101" />
        <TextInputField label="Monthly Rent (INR)" keyboardType="numeric" value={flatForm.monthly_rent} onChangeText={(v) => setFlatForm({ ...flatForm, monthly_rent: v })} placeholder="12500" />
        <TextInputField label="Expected Deposit (INR)" keyboardType="numeric" value={flatForm.expected_deposit} onChangeText={(v) => setFlatForm({ ...flatForm, expected_deposit: v })} placeholder="50000" />
        <PrimaryButton title="Save Flat" onPress={handleSaveFlat} fullWidth />
      </AppModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: SPACING.sm },
  btn: { flex: 1 },
});
