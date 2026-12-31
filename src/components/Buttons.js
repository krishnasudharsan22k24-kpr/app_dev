import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../constants';

export function PrimaryButton({
  title,
  onPress,
  icon,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
}) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        styles.primary,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.primaryPressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={COLORS.surface} />
      ) : (
        <View style={styles.content}>
          {icon ? (
            <Ionicons name={icon} size={18} color={COLORS.surface} style={styles.icon} />
          ) : null}
          <Text style={styles.primaryText}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function SecondaryButton({
  title,
  onPress,
  icon,
  loading = false,
  disabled = false,
  fullWidth = false,
  variant = 'outline',
  style,
}) {
  const isDisabled = disabled || loading;
  const isDanger = variant === 'danger';
  const tintColor = isDanger ? COLORS.danger : COLORS.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        styles.secondary,
        isDanger && styles.dangerOutline,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.secondaryPressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={tintColor} />
      ) : (
        <View style={styles.content}>
          {icon ? (
            <Ionicons name={icon} size={18} color={tintColor} style={styles.icon} />
          ) : null}
          <Text style={[styles.secondaryText, isDanger && styles.dangerText]}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: SPACING.md + 4,
    paddingVertical: SPACING.sm + 4,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: SPACING.sm,
  },
  primary: {
    backgroundColor: COLORS.primary,
  },
  primaryPressed: {
    backgroundColor: COLORS.primaryLight,
  },
  primaryText: {
    color: COLORS.surface,
    fontSize: 15,
    fontWeight: '600',
  },
  secondary: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  dangerOutline: {
    borderColor: COLORS.danger,
  },
  secondaryPressed: {
    backgroundColor: COLORS.primarySoft,
  },
  secondaryText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  dangerText: {
    color: COLORS.danger,
  },
  disabled: {
    opacity: 0.5,
  },
});
