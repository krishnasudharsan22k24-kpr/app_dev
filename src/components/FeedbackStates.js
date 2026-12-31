import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../constants';
import { PrimaryButton } from './Buttons';

export function LoadingIndicator({ message = 'Loading...' }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      {message ? <Text style={styles.caption}>{message}</Text> : null}
    </View>
  );
}

export function EmptyState({
  icon = 'folder-open-outline',
  title = 'Nothing here yet',
  message,
  actionLabel,
  onAction,
}) {
  return (
    <View style={styles.center}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={30} color={COLORS.textSecondary} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <PrimaryButton
          title={actionLabel}
          onPress={onAction}
          style={styles.button}
        />
      ) : null}
    </View>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'Please try again.',
  retryLabel = 'Retry',
  onRetry,
}) {
  return (
    <View style={styles.center}>
      <View style={[styles.iconWrap, styles.errorIconWrap]}>
        <Ionicons name="alert-circle-outline" size={30} color={COLORS.danger} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry ? (
        <PrimaryButton
          title={retryLabel}
          onPress={onRetry}
          style={styles.button}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    gap: SPACING.sm,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  errorIconWrap: {
    backgroundColor: COLORS.dangerBg,
  },
  title: {
    ...TYPOGRAPHY.h3,
    textAlign: 'center',
  },
  message: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
    maxWidth: 280,
  },
  caption: {
    ...TYPOGRAPHY.caption,
    marginTop: SPACING.xs,
  },
  button: {
    marginTop: SPACING.sm,
  },
});
