import { getCurrentNetworkState, subscribeNetworkState } from '@/services/network/NetworkService';
import type { NetworkStateSnapshot } from '@/services/network/types';
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useDatabase } from './DatabaseProvider';
import { queryClient, queryKeys } from './QueryProvider';

const NetworkContext = createContext<NetworkStateSnapshot>({
  isConnected: true,
  isInternetReachable: null,
  isOnline: true,
});

export function useNetwork(): NetworkStateSnapshot {
  return useContext(NetworkContext);
}

export function NetworkProvider({ children }: { children: React.ReactNode }) {
  const [network, setNetwork] = useState<NetworkStateSnapshot>({
    isConnected: true,
    isInternetReachable: null,
    isOnline: true,
  });
  const wasOnlineRef = useRef<boolean | null>(null);
  const { ready, syncService } = useDatabase();

  useEffect(() => {
    let active = true;
    void getCurrentNetworkState().then((snapshot) => {
      if (active) {
        wasOnlineRef.current = snapshot.isOnline;
        setNetwork(snapshot);
      }
    });

    const unsubscribe = subscribeNetworkState((snapshot) => {
      const prevOnline = wasOnlineRef.current;
      wasOnlineRef.current = snapshot.isOnline;
      setNetwork(snapshot);

      if (prevOnline === true && !snapshot.isOnline) {
        AccessibilityInfo.announceForAccessibility("You're offline. Showing saved breeds.");
      } else if (prevOnline === false && snapshot.isOnline) {
        AccessibilityInfo.announceForAccessibility('Internet connection restored.');
      }

      // Trigger background revalidation only when recovering from offline to online and data is missing/stale
      if (prevOnline === false && snapshot.isOnline && ready && syncService) {
        void (async () => {
          const [needsInitial, stale] = await Promise.all([
            syncService.needsInitialSync(),
            syncService.isDataStale(),
          ]);
          if (needsInitial || stale) {
            await syncService.runSync({ reason: 'network_restored' });
            await queryClient.invalidateQueries({ queryKey: queryKeys.breeds.all });
            await queryClient.invalidateQueries({ queryKey: queryKeys.groups.all });
            await queryClient.invalidateQueries({ queryKey: queryKeys.sync.meta });
          }
        })();
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [ready, syncService]);

  const value = useMemo(() => network, [network]);
  return <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>;
}
