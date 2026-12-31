import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DatabaseProvider } from '../src/context/DatabaseContext';
import { COLORS, TYPOGRAPHY } from '../src/constants';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <DatabaseProvider>
        <StatusBar style="light" backgroundColor={COLORS.primary} />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: COLORS.primary },
            headerTintColor: COLORS.surface,
            headerTitleStyle: { ...TYPOGRAPHY.h3, color: COLORS.surface },
            contentStyle: { backgroundColor: COLORS.background },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="more/[section]" options={{ title: 'Details' }} />
        </Stack>
      </DatabaseProvider>
    </SafeAreaProvider>
  );
}
