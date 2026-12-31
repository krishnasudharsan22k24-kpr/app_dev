import React, { useState } from 'react';
import {
  EmptyState,
  PaymentCard,
  ScreenContainer,
  SearchBar,
} from '../../src/components';

export default function PaymentsScreen() {
  const [query, setQuery] = useState('');

  return (
    <ScreenContainer>
      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="Search payments..."
      />

      <PaymentCard
        tenantName="Sample Tenant"
        propertyLabel="Flat 101 • Preview"
        amount={12500}
        date={new Date().toISOString()}
        status="Preview"
        statusVariant="info"
        onPress={() => {}}
      />

      <EmptyState
        icon="wallet-outline"
        title="No payments recorded yet"
        message="Rent collection, receipts, and dues tracking will be enabled in upcoming modules."
      />
    </ScreenContainer>
  );
}
