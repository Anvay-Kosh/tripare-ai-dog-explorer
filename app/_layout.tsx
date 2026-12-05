import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { AppProviders, useDatabase } from '@/providers/AppProviders';
import { SyncStatusWatcher } from '@/providers/SyncStatusWatcher';

function SyncStarter() {
  const { syncService, ready } = useDatabase();

  useEffect(() => {
    if (!ready || !syncService) return;
    void (async () => {
      await syncService.recoverInterruptedRun();
      const needsInitial = await syncService.needsInitialSync();
      if (needsInitial) {
        await syncService.runSync();
        return;
      }
      const stale = await syncService.isDataStale();
      if (stale) {
        await syncService.runSync();
      }
    })();
  }, [ready, syncService]);

  return null;
}

export default function RootLayout() {
  useFrameworkReady();

  return (
    <AppProviders>
      <SyncStarter />
      <SyncStatusWatcher />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="breed/[id]" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </AppProviders>
  );
}
