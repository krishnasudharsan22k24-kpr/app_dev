import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants';
import { formatDate, formatINR } from '../utils';
import { StatusBadge } from './StatusBadge';

export function PropertyCard({
  name,
  address,
  unitsCount = 0,
  occupiedCount = 0,
  monthlyRent,
  status = 'Active',
  statusVariant = 'success',
  onPress,
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.headerRow}>
        <View style={styles.iconCircle}>
          <Ionicons name="business-outline" size={20} color={COLORS.primary} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title} numberOfLines={1}>
            {name}
          </Text>
          {address ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {address}
            </Text>
          ) : null}
        </View>
        <StatusBadge label={status} variant={statusVariant} />
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Occupancy</Text>
          <Text style={styles.metaValue}>
            {occupiedCount}/{unitsCount} units
          </Text>
        </View>
        {monthlyRent !== undefined ? (
          <View style={[styles.metaItem, styles.metaRight]}>
            <Text style={styles.metaLabel}>Monthly Rent</Text>
            <Text style={styles.metaValue}>{formatINR(monthlyRent)}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

export function TenantCard({
  name,
  propertyLabel,
  phone,
  rentAmount,
  status = 'Active',
  statusVariant = 'success',
  onPress,
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.headerRow}>
        <View style={styles.iconCircle}>
          <Ionicons name="person-outline" size={20} color={COLORS.primary} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title} numberOfLines={1}>
            {name}
          </Text>
          {propertyLabel ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {propertyLabel}
            </Text>
          ) : null}
        </View>
        <StatusBadge label={status} variant={statusVariant} />
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Phone</Text>
          <Text style={styles.metaValue}>{phone || '—'}</Text>
        </View>
        {rentAmount !== undefined ? (
          <View style={[styles.metaItem, styles.metaRight]}>
            <Text style={styles.metaLabel}>Rent</Text>
            <Text style={styles.metaValue}>{formatINR(rentAmount)}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

export function PaymentCard({
  tenantName,
  propertyLabel,
  amount,
  date,
  status = 'Paid',
  statusVariant = 'success',
  onPress,
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.headerRow}>
        <View style={styles.iconCircle}>
          <Ionicons name="wallet-outline" size={20} color={COLORS.primary} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title} numberOfLines={1}>
            {tenantName}
          </Text>
          {propertyLabel ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {propertyLabel}
            </Text>
          ) : null}
        </View>
        <StatusBadge label={status} variant={statusVariant} />
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Date</Text>
          <Text style={styles.metaValue}>{date ? formatDate(date) : '—'}</Text>
        </View>
        <View style={[styles.metaItem, styles.metaRight]}>
          <Text style={styles.metaLabel}>Amount</Text>
          <Text style={[styles.metaValue, styles.amountValue]}>
            {formatINR(amount)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    gap: SPACING.md - 4,
    ...SHADOWS.sm,
  },
  cardPressed: {
    opacity: 0.92,
    backgroundColor: COLORS.surfaceAlt,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 4,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...TYPOGRAPHY.h3,
    fontSize: 16,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  metaItem: {
    gap: 2,
  },
  metaRight: {
    alignItems: 'flex-end',
  },
  metaLabel: {
    ...TYPOGRAPHY.small,
  },
  metaValue: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.text,
  },
  amountValue: {
    fontWeight: '700',
  },
});
