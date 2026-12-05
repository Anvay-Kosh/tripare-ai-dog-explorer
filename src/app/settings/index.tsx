import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { spacing } from '@/theme/spacing';
import { dimensions } from '@/theme/dimensions';
import { SafeAreaScreen, ScreenHeader, ScrollContainer } from '@/components/layout/ScreenContainer';
import {
  AppButton,
  AppText,
  Divider,
  PressableScale,
  SegmentedControl,
  Surface,
} from '@/components/ui';
import { AppIcon } from '@/theme/icons';
import { useTheme } from '@/theme/ThemeProvider';
import {
  CacheUsageIndicator,
  formatBytes,
  formatRelativeTime,
  OfflineStatus,
} from '@/components/feedback/SyncIndicators';
import { useDatabase, useNetwork, queryClient, queryKeys } from '@/providers/AppProviders';
import { useSyncProgress } from '@/providers/SyncStatusWatcher';
import { useRootStore } from '@/store/useRootStore';
import {
  useImageCacheStatsQuery,
  useSyncMetadataQuery,
  useSyncMutation,
} from '@/features/breeds/hooks/useBreedQueries';
import type { ThemePreference } from '@/theme/theme.types';

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

export default function SettingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { repository, imageCache } = useDatabase();
  const { isOnline } = useNetwork();
  const syncProgress = useSyncProgress();

  const themePreference = useRootStore((s) => s.themePreference);
  const setThemePreference = useRootStore((s) => s.setThemePreference);
  const showToast = useRootStore((s) => s.showToast);
  const showAlert = useRootStore((s) => s.showAlert);

  const { data: meta } = useSyncMetadataQuery();
  const { data: cacheStats } = useImageCacheStatsQuery();
  const syncMutation = useSyncMutation();

  const syncing =
    syncMutation.isPending ||
    syncProgress?.status === 'checking' ||
    syncProgress?.status === 'downloading' ||
    syncProgress?.status === 'validating' ||
    syncProgress?.status === 'enriching' ||
    syncProgress?.status === 'committing';

  const handleClearImageCache = () => {
    if (!imageCache) return;
    showAlert({
      title: 'Clear image cache',
      message:
        'This removes cached photos from disk to free space. Your saved breed catalog and favorites will remain intact.',
      confirmText: 'Clear cache',
      onConfirm: () => {
        void imageCache.clearCache().then(async () => {
          await queryClient.invalidateQueries({ queryKey: queryKeys.sync.cacheStats });
          await queryClient.invalidateQueries({ queryKey: queryKeys.breeds.all });
          showToast({ type: 'success', message: 'Image cache cleared.' });
        });
      },
    });
  };

  const handleResetLocalData = () => {
    if (!repository || !imageCache) return;
    showAlert({
      title: 'Reset all local data',
      message:
        'This permanently deletes all saved breeds, groups, cached photos, and favorites. This cannot be undone.',
      confirmText: 'Reset data',
      destructive: true,
      onConfirm: () => {
        void (async () => {
          await imageCache.clearCache();
          await repository.clearAllData();
          await queryClient.invalidateQueries();
          showToast({ type: 'info', message: 'Local data reset complete.' });
        })();
      },
    });
  };

  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <SafeAreaScreen>
      <View style={styles.headerWrap}>
        <ScreenHeader title="Settings" showBack />
      </View>

      <ScrollContainer>
        <View style={styles.stack}>
          <SettingsGroup title="Appearance">
            <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
              Tripare opens in warm Ivory light mode by default.
            </AppText>
            <SegmentedControl
              options={THEME_OPTIONS}
              value={themePreference}
              onChange={setThemePreference}
            />
          </SettingsGroup>

          <SettingsGroup title="Synchronization">
            <View style={styles.rowBetween}>
              <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
                Connectivity
              </AppText>
              <OfflineStatus isOnline={isOnline} />
            </View>
            <MetaRow
              label="Last successful sync"
              value={formatRelativeTime(meta?.lastSuccessfulSyncAt ?? null)}
            />
            <MetaRow label="Saved breeds" value={String(meta?.totalBreeds ?? 0)} />
            <MetaRow label="Breed groups" value={String(meta?.totalGroups ?? 0)} />
            <MetaRow
              label="Search engine"
              value={repository?.isFts5Available() ? 'SQLite FTS5' : 'Indexed SQL LIKE'}
            />
            {meta?.lastError ? (
              <AppText variant="caption" color={(t) => t.colors.error}>
                Last error: {meta.lastError}
              </AppText>
            ) : null}
            <AppButton
              label={syncing ? 'Synchronizing…' : 'Refresh breed data'}
              icon="refresh"
              loading={syncing}
              onPress={() => syncMutation.mutate(true)}
            />
          </SettingsGroup>

          <SettingsGroup title="Storage">
            <CacheUsageIndicator
              usedBytes={cacheStats?.usedBytes ?? 0}
              maxBytes={cacheStats?.maxBytes ?? 100 * 1024 * 1024}
            />
            <MetaRow label="Cached images" value={String(cacheStats?.cachedCount ?? 0)} />
            <MetaRow label="SQLite database size" value={formatBytes(cacheStats?.dbBytes ?? 0)} />
            <AppText variant="caption" color={(t) => t.colors.textSecondary}>
              Application-managed image cache excludes system or device storage outside Tripare.
            </AppText>
            <AppButton
              label="Clear image cache"
              variant="secondary"
              onPress={handleClearImageCache}
            />
          </SettingsGroup>

          <SettingsGroup title="Information & Licenses">
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Open About and Attribution"
              onPress={() => router.push('/about')}
              style={styles.navRow}
            >
              <View style={styles.navLeft}>
                <AppIcon name="book" size={18} color={theme.colors.primary} />
                <AppText variant="body">Sources, licenses & about</AppText>
              </View>
              <AppIcon name="chevronRight" size={18} color={theme.colors.textMuted} />
            </PressableScale>
            <Divider />
            <MetaRow label="App version" value={appVersion} />
          </SettingsGroup>

          <SettingsGroup title="Danger zone">
            <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
              Resetting local data wipes your offline breed library and favorites until you sync
              again.
            </AppText>
            <AppButton
              label="Reset all local data"
              variant="danger"
              icon="trash"
              onPress={handleResetLocalData}
            />
          </SettingsGroup>
        </View>
      </ScrollContainer>
    </SafeAreaScreen>
  );
}

function SettingsGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.groupWrap}>
      <AppText variant="heading4" accessibilityRole="header">
        {title}
      </AppText>
      <Surface padding={spacing.space4} style={styles.card}>
        {children}
      </Surface>
    </View>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.rowBetween}>
      <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
        {label}
      </AppText>
      <AppText variant="bodySmall">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    paddingHorizontal: dimensions.screenPadding,
  },
  stack: {
    gap: spacing.space6,
    paddingTop: spacing.space2,
  },
  groupWrap: {
    gap: spacing.space2,
  },
  card: {
    gap: spacing.space3,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.space3,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
  },
  navLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.space3,
  },
});
