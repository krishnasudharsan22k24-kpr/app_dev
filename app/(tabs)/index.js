import React, { useCallback, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { LoadingIndicator, ScreenContainer, StatusBadge } from '../../src/components';
import { APP_CONFIG, COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../src/constants';
import { useDatabase } from '../../src/hooks/useDatabase';
import { getFinancialSummary } from '../../src/services';
import { formatINR, LOADING_STATUS } from '../../src/utils';

export default function DashboardScreen() {
  const { status } = useDatabase();
  const [summary, setSummary] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    if (status !== LOADING_STATUS.SUCCESS) return;
    try {
      const data = await getFinancialSummary();
      setSummary(data);
    } catch {
      setSummary(null);
    }
  }, [status]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  if (status === LOADING_STATUS.LOADING && !summary) {
    return (
      <ScreenContainer>
        <LoadingIndicator message="Initializing RentRoost database..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <Text style={styles.brand}>{APP_CONFIG.name}</Text>
          <StatusBadge
            label={status === LOADING_STATUS.SUCCESS ? 'Offline Ready' : 'Initializing'}
            variant={status === LOADING_STATUS.SUCCESS ? 'success' : 'warning'}
          />
        </View>
        <Text style={styles.heroSub}>
          Financial overview • {summary?.billingMonth || 'Current Month'}
        </Text>
      </View>

      <View style={styles.grid}>
        <StatCard label="Expected Rent" value={formatINR(summary?.expectedRent || 0)} />
        <StatCard label="Collected Rent" value={formatINR(summary?.collectedRent || 0)} accent={COLORS.success} />
        <StatCard label="Outstanding" value={formatINR(summary?.outstandingRent || 0)} accent={COLORS.warning} />
        <StatCard label="Overdue Rent" value={formatINR(summary?.overdueRent || 0)} accent={COLORS.danger} />
        <StatCard label="Deposits Held" value={formatINR(summary?.depositsHeld || 0)} />
        <StatCard label="Total Expenses" value={formatINR(summary?.totalExpenses || 0)} accent={COLORS.danger} />
        <StatCard label="Maintenance Exp." value={formatINR(summary?.maintenanceExpenses || 0)} />
        <StatCard
          label="Net Rental Income"
          value={formatINR(summary?.netRentalIncome || 0)}
          accent={(summary?.netRentalIncome || 0) >= 0 ? COLORS.success : COLORS.danger}
        />
      </View>

      <View style={styles.portfolioCard}>
        <Text style={styles.sectionTitle}>Portfolio Snapshot</Text>
        <View style={styles.portfolioRow}>
          <View style={styles.pItem}>
            <Text style={styles.pValue}>{summary?.propertiesCount ?? 0}</Text>
            <Text style={styles.pLabel}>Properties</Text>
          </View>
          <View style={styles.pItem}>
            <Text style={styles.pValue}>{summary?.flatsCount ?? 0}</Text>
            <Text style={styles.pLabel}>Flats</Text>
          </View>
          <View style={styles.pItem}>
            <Text style={styles.pValue}>{summary?.activeTenants ?? 0}</Text>
            <Text style={styles.pLabel}>Active Tenants</Text>
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, accent ? { color: accent } : null]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.xs,
    ...SHADOWS.md,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { ...TYPOGRAPHY.h1, color: COLORS.surface },
  heroSub: { fontSize: 14, color: '#D7E2F0' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm + 2 },
  statCard: {
    width: '48.2%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md - 2,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    gap: SPACING.xs,
    ...SHADOWS.sm,
  },
  statLabel: { ...TYPOGRAPHY.caption, fontSize: 12 },
  statValue: { ...TYPOGRAPHY.h3, fontWeight: '700' },
  portfolioCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    gap: SPACING.sm + 4,
    ...SHADOWS.sm,
  },
  sectionTitle: { ...TYPOGRAPHY.h3 },
  portfolioRow: { flexDirection: 'row', justifyContent: 'space-around' },
  pItem: { alignItems: 'center', gap: 2 },
  pValue: { ...TYPOGRAPHY.h2, color: COLORS.primary },
  pLabel: { ...TYPOGRAPHY.caption },
});
