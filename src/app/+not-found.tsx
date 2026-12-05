import React from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaScreen } from '@/components/layout/ScreenContainer';
import { EmptyState } from '@/components/ui';

export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <SafeAreaScreen>
      <EmptyState
        icon="alert"
        title="Screen not found"
        message="This route does not exist in Tripare."
        actionLabel="Return to Explore"
        onAction={() => router.replace('/(tabs)')}
      />
    </SafeAreaScreen>
  );
}
