import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Stack, useFocusEffect } from 'expo-router';
import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { PrimaryButton, ScreenContainer, SecondaryButton } from '../../src/components';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../src/constants';
import { getFinancialSummary, getLandlordProfile } from '../../src/services';
import { formatDate, formatINR } from '../../src/utils';

export default function ReportsScreen() {
  const [summary, setSummary] = useState(null);

  const load = useCallback(async () => {
    const s = await getFinancialSummary();
    setSummary(s);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const exportPDF = async () => {
    if (!summary) return;
    const landlord = await getLandlordProfile();
    const html = `
      <html><body style="font-family:Arial;padding:24px;color:#142B4A;">
        <h1>RentRoost Financial Summary (${summary.billingMonth})</h1>
        <p>${landlord.business_name || landlord.full_name || 'Landlord'} • Generated ${formatDate(new Date())}</p>
        <table border="1" cellspacing="0" cellpadding="8" style="width:100%;border-collapse:collapse;">
          <tr><td>Expected Rent</td><td>${formatINR(summary.expectedRent)}</td></tr>
          <tr><td>Collected Rent</td><td>${formatINR(summary.collectedRent)}</td></tr>
          <tr><td>Outstanding Rent</td><td>${formatINR(summary.outstandingRent)}</td></tr>
          <tr><td>Overdue Rent</td><td>${formatINR(summary.overdueRent)}</td></tr>
          <tr><td>Security Deposits Held (not income)</td><td>${formatINR(summary.depositsHeld)}</td></tr>
          <tr><td>Total Actual Expenses</td><td>${formatINR(summary.totalExpenses)}</td></tr>
          <tr><td><strong>Net Rental Income</strong></td><td><strong>${formatINR(summary.netRentalIncome)}</strong></td></tr>
        </table>
        <p style="font-size:11px;color:#5A6B82;margin-top:20px;">For tax preparation record-keeping only; not professional tax advice.</p>
      </body></html>`;
    const { uri } = await Print.printToFileAsync({ html });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf' });
    } else {
      Alert.alert('Saved', `PDF saved to ${uri}`);
    }
  };

  const exportCSV = async () => {
    if (!summary) return;
    const csv = [
      'Metric,Amount (INR)',
      `Expected Rent,${summary.expectedRent}`,
      `Collected Rent,${summary.collectedRent}`,
      `Outstanding Rent,${summary.outstandingRent}`,
      `Overdue Rent,${summary.overdueRent}`,
      `Deposits Held,${summary.depositsHeld}`,
      `Total Expenses,${summary.totalExpenses}`,
      `Maintenance Expenses,${summary.maintenanceExpenses}`,
      `Net Rental Income,${summary.netRentalIncome}`,
    ].join('\n');
    const fileUri = `${FileSystem.documentDirectory}rentroost-report-${summary.billingMonth}.csv`;
    await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, { mimeType: 'text/csv' });
    } else {
      Alert.alert('Saved', `CSV saved to ${fileUri}`);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Financial Reports' }} />
      <ScreenContainer edges={['bottom']}>
        {summary ? (
          <View style={styles.card}>
            <Text style={styles.title}>Monthly Report ({summary.billingMonth})</Text>
            <Row label="Expected Rent" value={formatINR(summary.expectedRent)} />
            <Row label="Collected Rent" value={formatINR(summary.collectedRent)} />
            <Row label="Outstanding Rent" value={formatINR(summary.outstandingRent)} />
            <Row label="Overdue Rent" value={formatINR(summary.overdueRent)} />
            <Row label="Security Deposits Held" value={formatINR(summary.depositsHeld)} />
            <Row label="Total Actual Expenses" value={formatINR(summary.totalExpenses)} />
            <Row label="Net Rental Income" value={formatINR(summary.netRentalIncome)} bold />
          </View>
        ) : null}

        <PrimaryButton title="Export PDF Report" icon="document-text-outline" onPress={exportPDF} fullWidth />
        <SecondaryButton title="Export CSV Report" icon="grid-outline" onPress={exportCSV} fullWidth />
      </ScreenContainer>
    </>
  );
}

function Row({ label, value, bold }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.label, bold && styles.bold]}>{label}</Text>
      <Text style={[styles.val, bold && styles.bold]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md, gap: SPACING.sm, borderWidth: 1, borderColor: COLORS.borderLight, ...SHADOWS.sm },
  title: { ...TYPOGRAPHY.h3, marginBottom: SPACING.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: COLORS.borderLight, paddingBottom: 6 },
  label: { ...TYPOGRAPHY.body },
  val: { ...TYPOGRAPHY.bodyMedium },
  bold: { fontWeight: '700', color: COLORS.primary },
});
