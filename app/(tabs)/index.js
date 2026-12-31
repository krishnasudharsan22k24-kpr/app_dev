import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  EmptyState,
  LoadingIndicator,
  ScreenContainer,
  StatusBadge,
} from '../../src/components';
import {
  APP_CONFIG,
  COLORS,
  RADIUS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../../src/constants';
import { useDatabase } from '../../src/hooks/useDatabase';
import { formatDate, formatINR, LOADING_STATUS } from '../../src/utils';

export default function DashboardScreen() {
  const { status, dbInfo } = useDatabase();

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <Text style={styles.brand}>{APP_CONFIG.name}</Text>
          <StatusBadge
            label={status === LOADING_STATUS.SUCCESS ? 'DB Ready' : 'Offline'}
            variant={status === LOADING_STATUS.SUCCESS ? 'success' : 'neutral'}
          />
        </View>
        <Text style={styles.heroSub}>
          Portfolio overview — {formatDate(new Date())}
        </Text>
      </View>

      <View style={styles.statsRow}>
        <StatCard label="Properties" value="0" />
        <StatCard label="Tenants" value="0" />
      </View>
      <View style={styles.statsRow}>
        <StatCard label="Collected" value={formatINR(0)} />
        <StatCard label="Pending" value={formatINR(0)} />
      </View>

      {status === LOADING_STATUS.LOADING ? (
        <LoadingIndicator message="Initializing local database..." />
      ) : (
        <View style={styles.card}>
          <EmptyState
            icon="home-outline"
            title="Welcome to RentRoost"
            message={`Local SQLite database${dbInfo ? ` (v${dbInfo.schemaVersion})` : ''} is ready. Properties, tenants, and payments will appear here in upcoming modules.`}
          />
        </View>
      )}
    </ScreenContainer>
  );
}

function StatCard({ label, value }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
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
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    ...TYPOGRAPHY.h1,
    color: COLORS.surface,
  },
  heroSub: {
    fontSize: 14,
    color: '#D7E2F0',
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm + 4,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    gap: SPACING.xs,
    ...SHADOWS.sm,
  },
  statLabel: {
    ...TYPOGRAPHY.caption,
  },
  statValue: {
    ...TYPOGRAPHY.h2,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.sm,
  },
});
