import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../src/constants';

const MORE_ITEMS = [
  {
    key: 'agreements',
    title: 'Agreements',
    subtitle: 'Rental contracts and renewal dates',
    icon: 'document-text-outline',
  },
  {
    key: 'maintenance',
    title: 'Maintenance',
    subtitle: 'Repairs and service requests',
    icon: 'construct-outline',
  },
  {
    key: 'expenses',
    title: 'Expenses',
    subtitle: 'Property bills and upkeep costs',
    icon: 'receipt-outline',
  },
  {
    key: 'reports',
    title: 'Reports',
    subtitle: 'Monthly income and occupancy summaries',
    icon: 'bar-chart-outline',
  },
  {
    key: 'settings',
    title: 'Settings',
    subtitle: 'App preferences and landlord profile',
    icon: 'settings-outline',
  },
  {
    key: 'backup',
    title: 'Backup and Restore',
    subtitle: 'Offline database export and recovery',
    icon: 'cloud-upload-outline',
  },
];

export default function MoreScreen() {
  const router = useRouter();

  return (
    <ScreenContainer>
      <View style={styles.list}>
        {MORE_ITEMS.map((item, index) => (
          <Pressable
            key={item.key}
            onPress={() => router.push(`/more/${item.key}`)}
            style={({ pressed }) => [
              styles.row,
              index < MORE_ITEMS.length - 1 && styles.rowBorder,
              pressed && styles.rowPressed,
            ]}
          >
            <View style={styles.iconCircle}>
              <Ionicons name={item.icon} size={20} color={COLORS.primary} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>{item.title}</Text>
              <Text style={styles.rowSubtitle}>{item.subtitle}</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.textMuted}
            />
          </Pressable>
        ))}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    gap: SPACING.sm + 4,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  rowPressed: {
    backgroundColor: COLORS.surfaceAlt,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 16,
  },
  rowSubtitle: {
    ...TYPOGRAPHY.caption,
  },
});
