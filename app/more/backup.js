import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Stack, useFocusEffect } from 'expo-router';
import { ConfirmDialog, PrimaryButton, ScreenContainer, SecondaryButton } from '../../src/components';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../src/constants';
import { createBackup, getBackupHistory, pickAndValidateBackup, restoreBackupPayload } from '../../src/services';
import { formatDate } from '../../src/utils';

export default function BackupScreen() {
  const [history, setHistory] = useState([]);
  const [pendingRestore, setPendingRestore] = useState(null);

  const load = useCallback(async () => {
    const rows = await getBackupHistory();
    setHistory(rows);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleBackup = async () => {
    try {
      const manifest = await createBackup();
      Alert.alert('Backup Created', `Saved ${manifest.totalRecords} record(s) (schema v${manifest.schemaVersion}).`);
      load();
    } catch (e) {
      Alert.alert('Backup Error', e.message);
    }
  };

  const handlePickRestore = async () => {
    try {
      const res = await pickAndValidateBackup();
      if (res) setPendingRestore(res.payload);
    } catch (e) {
      Alert.alert('Invalid Backup', e.message);
    }
  };

  const handleConfirmRestore = async () => {
    try {
      const payload = pendingRestore;
      setPendingRestore(null);
      const manifest = await restoreBackupPayload(payload);
      Alert.alert('Restore Complete', `Restored ${manifest.totalRecords} record(s). A safety backup was created first.`);
      load();
    } catch (e) {
      Alert.alert('Restore Failed', e.message);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Backup & Restore' }} />
      <ScreenContainer edges={['bottom']}>
        <PrimaryButton title="Create Local Backup" icon="cloud-upload-outline" onPress={handleBackup} fullWidth />
        <SecondaryButton title="Restore from Backup File" icon="cloud-download-outline" onPress={handlePickRestore} fullWidth />

        <View style={styles.card}>
          <Text style={styles.title}>Backup History</Text>
          {history.length === 0 ? (
            <Text style={styles.sub}>No backups created yet.</Text>
          ) : (
            history.map((h) => (
              <View key={h.id} style={styles.row}>
                <Text style={styles.name} numberOfLines={1}>{h.file_name}</Text>
                <Text style={styles.sub}>{formatDate(h.created_at)} • {h.record_count} records • v{h.schema_version}</Text>
              </View>
            ))
          )}
        </View>

        <ConfirmDialog
          visible={!!pendingRestore}
          title="Confirm Restore"
          message={pendingRestore ? `Restore ${pendingRestore.manifest.totalRecords} record(s) from ${formatDate(pendingRestore.manifest.createdAt)}? A safety backup will be created first.` : ''}
          confirmLabel="Restore Now"
          destructive
          onConfirm={handleConfirmRestore}
          onCancel={() => setPendingRestore(null)}
        />
      </ScreenContainer>
    </>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md, gap: SPACING.sm, borderWidth: 1, borderColor: COLORS.borderLight, ...SHADOWS.sm },
  title: { ...TYPOGRAPHY.h3 },
  row: { borderTopWidth: 1, borderTopColor: COLORS.borderLight, paddingTop: SPACING.sm, gap: 2 },
  name: { ...TYPOGRAPHY.bodyMedium, fontSize: 13 },
  sub: { ...TYPOGRAPHY.caption },
});
