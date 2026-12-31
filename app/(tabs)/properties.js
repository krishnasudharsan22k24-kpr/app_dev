import React, { useState } from 'react';
import { View } from 'react-native';
import {
  EmptyState,
  PropertyCard,
  ScreenContainer,
  SearchBar,
} from '../../src/components';

export default function PropertiesScreen() {
  const [query, setQuery] = useState('');

  return (
    <ScreenContainer>
      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="Search properties..."
      />

      <View>
        <PropertyCard
          name="Sample Residency"
          address="Preview card — data connects in future module"
          unitsCount={4}
          occupiedCount={3}
          monthlyRent={12500}
          status="Preview"
          statusVariant="info"
          onPress={() => {}}
        />
      </View>

      <EmptyState
        icon="business-outline"
        title="No properties added yet"
        message="Property creation and management will be enabled in the next modules."
      />
    </ScreenContainer>
  );
}
