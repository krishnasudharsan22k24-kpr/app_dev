import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../constants';

const VARIANT_STYLES = {
  success: { bg: COLORS.successBg, text: COLORS.success },
  warning: { bg: COLORS.warningBg, text: COLORS.warning },
  danger: { bg: COLORS.dangerBg, text: COLORS.danger },
  info: { bg: COLORS.infoBg, text: COLORS.info },
  neutral: { bg: COLORS.surfaceAlt, text: COLORS.textSecondary },
};

export function StatusBadge({ label, variant = 'neutral', style }) {
  const palette = VARIANT_STYLES[variant] || VARIANT_STYLES.neutral;

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }, style]}>
      <Text style={[styles.text, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
