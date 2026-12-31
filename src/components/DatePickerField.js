import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants';
import { formatDate } from '../utils';
import { PrimaryButton, SecondaryButton } from './Buttons';

/**
 * Pure-JS date picker field compatible with Expo Go and Android APK builds
 * without requiring extra native modules.
 */
export function DatePickerField({
  label,
  value,
  onChange,
  placeholder = 'Select date',
  error,
  style,
}) {
  const [visible, setVisible] = useState(false);
  const initialDate = value ? new Date(value) : new Date();
  const [draftDate, setDraftDate] = useState(
    Number.isNaN(initialDate.getTime()) ? new Date() : initialDate
  );

  const openPicker = () => {
    const parsed = value ? new Date(value) : new Date();
    setDraftDate(Number.isNaN(parsed.getTime()) ? new Date() : parsed);
    setVisible(true);
  };

  const adjust = (unit, delta) => {
    const next = new Date(draftDate);
    if (unit === 'day') next.setDate(next.getDate() + delta);
    if (unit === 'month') next.setMonth(next.getMonth() + delta);
    if (unit === 'year') next.setFullYear(next.getFullYear() + delta);
    setDraftDate(next);
  };

  const confirmDate = () => {
    onChange(draftDate.toISOString().split('T')[0]);
    setVisible(false);
  };

  return (
    <View style={[styles.container, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable
        onPress={openPicker}
        style={[styles.trigger, error && styles.triggerError]}
      >
        <Text style={[styles.triggerText, !value && styles.placeholderText]}>
          {value ? formatDate(value) : placeholder}
        </Text>
        <Ionicons
          name="calendar-outline"
          size={18}
          color={COLORS.textSecondary}
        />
      </Pressable>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setVisible(false)}>
          <Pressable style={styles.card} onPress={() => {}}>
            <Text style={styles.title}>{label || 'Select Date'}</Text>
            <Text style={styles.preview}>{formatDate(draftDate)}</Text>

            <View style={styles.controlsRow}>
              <Stepper
                title="Day"
                value={draftDate.getDate()}
                onInc={() => adjust('day', 1)}
                onDec={() => adjust('day', -1)}
              />
              <Stepper
                title="Month"
                value={draftDate.getMonth() + 1}
                onInc={() => adjust('month', 1)}
                onDec={() => adjust('month', -1)}
              />
              <Stepper
                title="Year"
                value={draftDate.getFullYear()}
                onInc={() => adjust('year', 1)}
                onDec={() => adjust('year', -1)}
              />
            </View>

            <View style={styles.actions}>
              <SecondaryButton
                title="Cancel"
                onPress={() => setVisible(false)}
                style={styles.actionBtn}
              />
              <PrimaryButton
                title="Select"
                onPress={confirmDate}
                style={styles.actionBtn}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function Stepper({ title, value, onInc, onDec }) {
  return (
    <View style={styles.stepper}>
      <Text style={styles.stepperLabel}>{title}</Text>
      <Pressable onPress={onInc} style={styles.stepBtn}>
        <Ionicons name="chevron-up" size={18} color={COLORS.primary} />
      </Pressable>
      <Text style={styles.stepValue}>{value}</Text>
      <Pressable onPress={onDec} style={styles.stepBtn}>
        <Ionicons name="chevron-down" size={18} color={COLORS.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.xs + 2,
  },
  label: {
    ...TYPOGRAPHY.label,
  },
  trigger: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
  },
  triggerError: {
    borderColor: COLORS.danger,
  },
  triggerText: {
    fontSize: 15,
    color: COLORS.textBody,
  },
  placeholderText: {
    color: COLORS.textMuted,
  },
  errorText: {
    fontSize: 12,
    color: COLORS.danger,
  },
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.md,
    ...SHADOWS.lg,
  },
  title: {
    ...TYPOGRAPHY.h3,
    textAlign: 'center',
  },
  preview: {
    ...TYPOGRAPHY.h2,
    color: COLORS.accent,
    textAlign: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  stepper: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.xs,
  },
  stepperLabel: {
    ...TYPOGRAPHY.small,
  },
  stepBtn: {
    padding: SPACING.xs,
  },
  stepValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  actionBtn: {
    flex: 1,
  },
});
