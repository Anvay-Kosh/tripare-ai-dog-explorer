import { CustomAlertOverlay } from '@/components/feedback/CustomAlert';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { ToastOverlay } from '@/components/feedback/Toast';
import React from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DatabaseProvider } from './DatabaseProvider';
import { NetworkProvider } from './NetworkProvider';
import { QueryProvider } from './QueryProvider';
import { ThemeProvider } from './ThemeProvider';

export { useDatabase } from './DatabaseProvider';
export { useNetwork } from './NetworkProvider';
export { queryClient, queryKeys } from './QueryProvider';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider>
          <ErrorBoundary>
            <DatabaseProvider>
              <QueryProvider>
                <NetworkProvider>
                  {children}
                  <ToastOverlay />
                  <CustomAlertOverlay />
                </NetworkProvider>
              </QueryProvider>
            </DatabaseProvider>
          </ErrorBoundary>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
