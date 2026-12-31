import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { EmptyState, ScreenContainer } from '../../src/components';

const SECTION_META = {
  agreements: {
    title: 'Agreements',
    icon: 'document-text-outline',
    message: 'Rental agreements and renewal reminders will be built in a future module.',
  },
  maintenance: {
    title: 'Maintenance',
    icon: 'construct-outline',
    message: 'Maintenance tickets and repair tracking will be built in a future module.',
  },
  expenses: {
    title: 'Expenses',
    icon: 'receipt-outline',
    message: 'Property expense tracking will be built in a future module.',
  },
  reports: {
    title: 'Reports',
    icon: 'bar-chart-outline',
    message: 'Financial and occupancy reports will be built in a future module.',
  },
  settings: {
    title: 'Settings',
    icon: 'settings-outline',
    message: 'App preferences and landlord profile settings will be built in a future module.',
  },
  backup: {
    title: 'Backup and Restore',
    icon: 'cloud-upload-outline',
    message: 'Offline database backup and restore will be built in a future module.',
  },
};

export default function MoreSectionScreen() {
  const { section } = useLocalSearchParams();
  const meta = SECTION_META[String(section)] || {
    title: 'Coming Soon',
    icon: 'apps-outline',
    message: 'This section will be implemented in an upcoming module.',
  };

  return (
    <>
      <Stack.Screen options={{ title: meta.title }} />
      <ScreenContainer edges={['bottom']}>
        <EmptyState
          icon={meta.icon}
          title={meta.title}
          message={meta.message}
        />
      </ScreenContainer>
    </>
  );
}
