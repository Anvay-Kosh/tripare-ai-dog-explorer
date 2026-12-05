import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { AppProviders, useDatabase, useNetwork } from '@/providers/AppProviders';
import { SyncStatusWatcher } from '@/providers/SyncStatusWatcher';
import { useTheme } from '@/theme/ThemeProvider';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { queryClient, queryKeys } from '@/providers/QueryProvider';
import { useRootStore } from '@/store/useRootStore';

void SplashScreen.preventAutoHideAsync().catch(() => {});

function SyncStarter() {
  const { syncService, ready } = useDatabase();
  const { isOnline } = useNetwork();

  useEffect(() => {
    if (!ready || !syncService) return;
    void (async () => {
      await syncService.recoverInterruptedRun();
      if (!isOnline) return;
      const [needsInitial, stale] = await Promise.all([
        syncService.needsInitialSync(),
        syncService.isDataStale(),
      ]);
      if (needsInitial || stale) {
        await syncService.runSync({ reason: needsInitial ? 'initial' : 'stale' });
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: queryKeys.breeds.all }),
          queryClient.invalidateQueries({ queryKey: queryKeys.groups.all }),
          queryClient.invalidateQueries({ queryKey: queryKeys.sync.meta }),
        ]);
      }
    })();
  }, [ready, syncService, isOnline]);

  return null;
}

function RootNavigator() {
  const theme = useTheme();
  return (
    <>
      <SyncStarter />
      <SyncStatusWatcher />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
          animation: 'default',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="breed/[id]" />
        <Stack.Screen name="gallery/[id]" options={{ animation: 'fade' }} />
        <Stack.Screen name="settings/index" />
        <Stack.Screen name="about/index" />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
    </>
  );
}

export default function RootLayout() {
  useFrameworkReady();
  const [storeHydrated, setStoreHydrated] = useState(() => useRootStore.persist.hasHydrated());

  const [fontsLoaded, fontError] = useFonts({
    'Manrope-Regular': require('../../assets/fonts/Manrope-Regular.ttf'),
    'Manrope-Medium': require('../../assets/fonts/Manrope-Medium.ttf'),
    'Manrope-SemiBold': require('../../assets/fonts/Manrope-SemiBold.ttf'),
    'Manrope-Bold': require('../../assets/fonts/Manrope-Bold.ttf'),
    'Manrope-ExtraBold': require('../../assets/fonts/Manrope-ExtraBold.ttf'),
    'DMSans-Regular': require('../../assets/fonts/DM-Sans-Regular.ttf'),
    'DMSans-Medium': require('../../assets/fonts/DM-Sans-Medium.ttf'),
    'DMSans-SemiBold': require('../../assets/fonts/DM-Sans-SemiBold.ttf'),
    'DMSans-Bold': require('../../assets/fonts/DM-Sans-Bold.ttf'),
  });

  useEffect(() => {
    if (storeHydrated) return;
    return useRootStore.persist.onFinishHydration(() => {
      setStoreHydrated(true);
    });
  }, [storeHydrated]);

  useEffect(() => {
    if ((fontsLoaded || fontError) && storeHydrated) {
      void SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError, storeHydrated]);

  if ((!fontsLoaded && !fontError) || !storeHydrated) {
    return null;
  }

  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
