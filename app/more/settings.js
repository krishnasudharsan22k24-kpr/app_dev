import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Switch, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Dropdown, PrimaryButton, ScreenContainer, TextInputField } from '../../src/components';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../src/constants';
import { getAppSettings, getLandlordProfile, saveLandlordProfile, updateAppSetting } from '../../src/services';
import { isValidEmail, isValidIndianPhone } from '../../src/utils';

const THEME_OPTIONS = [
  { label: 'System Default', value: 'system' },
  { label: 'Light Theme', value: 'light' },
  { label: 'Dark Theme', value: 'dark' },
];

export default function SettingsScreen() {
  const [profile, setProfile] = useState({
    full_name: '',
    business_name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pin_code: '',
  });
  const [theme, setTheme] = useState('system');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  useEffect(() => {
    (async () => {
      const [p, s] = await Promise.all([getLandlordProfile(), getAppSettings()]);
      setProfile((prev) => ({ ...prev, ...p }));
      if (s.theme) setTheme(s.theme);
      setNotificationsEnabled(s.notifications_enabled !== '0');
    })();
  }, []);

  const handleSave = async () => {
    if (profile.phone && !isValidIndianPhone(profile.phone)) {
      Alert.alert('Validation', 'Please enter a valid 10-digit Indian phone number.');
      return;
    }
    if (profile.email && !isValidEmail(profile.email)) {
      Alert.alert('Validation', 'Please enter a valid email address.');
      return;
    }
    await saveLandlordProfile(profile);
    await updateAppSetting('theme', theme);
    await updateAppSetting('notifications_enabled', notificationsEnabled ? '1' : '0');
    Alert.alert('Saved', 'Landlord profile and settings saved to SQLite.');
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Profile & Settings' }} />
      <ScreenContainer edges={['bottom']}>
        <View style={styles.card}>
          <Text style={styles.title}>Landlord Profile</Text>
          <TextInputField label="Full Name" value={profile.full_name} onChangeText={(v) => setProfile({ ...profile, full_name: v })} />
          <TextInputField label="Business Name" value={profile.business_name} onChangeText={(v) => setProfile({ ...profile, business_name: v })} />
          <TextInputField label="Phone Number" keyboardType="phone-pad" value={profile.phone} onChangeText={(v) => setProfile({ ...profile, phone: v })} />
          <TextInputField label="Email Address" keyboardType="email-address" value={profile.email} onChangeText={(v) => setProfile({ ...profile, email: v })} />
          <TextInputField label="Address" value={profile.address} onChangeText={(v) => setProfile({ ...profile, address: v })} />
          <TextInputField label="City" value={profile.city} onChangeText={(v) => setProfile({ ...profile, city: v })} />
          <TextInputField label="State" value={profile.state} onChangeText={(v) => setProfile({ ...profile, state: v })} />
          <TextInputField label="PIN Code" keyboardType="numeric" value={profile.pin_code} onChangeText={(v) => setProfile({ ...profile, pin_code: v })} />
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>App Preferences</Text>
          <Dropdown label="Theme" value={theme} options={THEME_OPTIONS} onSelect={setTheme} />
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Rent Due Reminders</Text>
            <Switch value={notificationsEnabled} onValueChange={setNotificationsEnabled} trackColor={{ true: COLORS.primary }} />
          </View>
          <Text style={styles.hint}>Currency: INR (₹) • Offline-first local storage</Text>
        </View>

        <PrimaryButton title="Save Profile & Settings" onPress={handleSave} fullWidth />
      </ScreenContainer>
    </>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md, gap: SPACING.sm + 2, borderWidth: 1, borderColor: COLORS.borderLight, ...SHADOWS.sm },
  title: { ...TYPOGRAPHY.h3 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: SPACING.xs },
  switchLabel: { ...TYPOGRAPHY.bodyMedium },
  hint: { ...TYPOGRAPHY.caption },
});
