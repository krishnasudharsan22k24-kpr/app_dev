import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { APP_CONFIG, COLORS, RADIUS, SPACING } from '../constants';
import { useDatabase } from '../hooks/useDatabase';
import { formatDate, formatINR, LOADING_STATUS } from '../utils';

export default function HomeScreen() {
  const { status, dbInfo, error, retry } = useDatabase();
  const isReady = status === LOADING_STATUS.SUCCESS;
  const isLoading = status === LOADING_STATUS.LOADING;
  const hasError = status === LOADING_STATUS.ERROR;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.hero}>
          <Text style={styles.brand}>{APP_CONFIG.name}</Text>
          <Text style={styles.subtitle}>
            Offline-first rental property management for small landlords
          </Text>
          <View style={styles.versionBadge}>
            <Text style={styles.versionText}>v{APP_CONFIG.version} • Android</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Foundation Status</Text>

          <View style={styles.row}>
            <Text style={styles.label}>Local Database (SQLite)</Text>
            {isLoading && <ActivityIndicator size="small" color={COLORS.primary} />}
            {isReady && (
              <View style={[styles.badge, styles.badgeSuccess]}>
                <Text style={styles.badgeSuccessText}>Ready</Text>
              </View>
            )}
            {hasError && (
              <View style={[styles.badge, styles.badgeError]}>
                <Text style={styles.badgeErrorText}>Error</Text>
              </View>
            )}
          </View>

          {isReady && dbInfo && (
            <>
              <View style={styles.row}>
                <Text style={styles.label}>Database File</Text>
                <Text style={styles.value}>{dbInfo.name}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Schema Version</Text>
                <Text style={styles.value}>v{dbInfo.schemaVersion}</Text>
              </View>
            </>
          )}

          {hasError && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
              <Pressable style={styles.retryButton} onPress={retry}>
                <Text style={styles.retryButtonText}>Retry Initialization</Text>
              </Pressable>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Environment Verification</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Currency Format</Text>
            <Text style={styles.value}>{formatINR(12500)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Date Format</Text>
            <Text style={styles.value}>{formatDate(new Date())}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Mode</Text>
            <Text style={styles.value}>Offline-first</Text>
          </View>
        </View>

        <Text style={styles.footer}>
          Module 1 complete — ready for property and tenant modules.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  hero: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  brand: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.surface,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 21,
    color: '#D7E2F0',
  },
  versionBadge: {
    alignSelf: 'flex-start',
    marginTop: SPACING.xs,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill,
  },
  versionText: {
    color: COLORS.surface,
    fontSize: 12,
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.sm + 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  label: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  badge: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  badgeSuccess: {
    backgroundColor: COLORS.successBg,
  },
  badgeSuccessText: {
    color: COLORS.success,
    fontSize: 12,
    fontWeight: '700',
  },
  badgeError: {
    backgroundColor: COLORS.errorBg,
  },
  badgeErrorText: {
    color: COLORS.error,
    fontSize: 12,
    fontWeight: '700',
  },
  errorBox: {
    backgroundColor: COLORS.errorBg,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm + 4,
    gap: SPACING.sm,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 13,
  },
  retryButton: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  retryButtonText: {
    color: COLORS.surface,
    fontSize: 13,
    fontWeight: '600',
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
});
