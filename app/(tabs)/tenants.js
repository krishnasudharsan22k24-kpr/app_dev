import React, { useState } from 'react';
import {
  EmptyState,
  ScreenContainer,
  SearchBar,
  TenantCard,
} from '../../src/components';

export default function TenantsScreen() {
  const [query, setQuery] = useState('');

  return (
    <ScreenContainer>
      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="Search tenants..."
      />

      <TenantCard
        name="Sample Tenant"
        propertyLabel="Flat 101 • Preview"
        phone="9876543210"
        rentAmount={12500}
        status="Preview"
        statusVariant="info"
        onPress={() => {}}
      />

      <EmptyState
        icon="people-outline"
        title="No tenants added yet"
        message="Tenant onboarding and lease tracking will be enabled in upcoming modules."
      />
    </ScreenContainer>
  );
}
