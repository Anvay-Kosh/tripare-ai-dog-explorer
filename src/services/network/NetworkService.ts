import * as Network from 'expo-network';
import type { NetworkStateSnapshot } from './types';

function toSnapshot(state: Network.NetworkState): NetworkStateSnapshot {
  const isConnected = state.isConnected ?? true;
  const isInternetReachable = state.isInternetReachable ?? null;
  const isOnline = isConnected && isInternetReachable !== false;
  return { isConnected, isInternetReachable, isOnline };
}

export async function getCurrentNetworkState(): Promise<NetworkStateSnapshot> {
  try {
    const state = await Network.getNetworkStateAsync();
    return toSnapshot(state);
  } catch {
    return { isConnected: true, isInternetReachable: null, isOnline: true };
  }
}

export function subscribeNetworkState(
  listener: (snapshot: NetworkStateSnapshot) => void,
): () => void {
  const subscription = Network.addNetworkStateListener((state) => {
    listener(toSnapshot(state));
  });
  return () => {
    subscription.remove();
  };
}
