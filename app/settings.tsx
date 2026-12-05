import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text as RNText, View, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, RefreshCw, Trash2 } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { typography, spacing, radius, dimensions } from '@/theme';
import { AppText, AppButton, Divider, Surface, LoadingIndicator } from '@/components/ui/primitives';
import { useDatabase } from '@/providers/AppProviders';
import { useSyncProgress } from '@/providers/SyncStatusWatcher';
import { useThemeStore } from '@/store/useThemeStore';
import type { SyncMetadataInfo } from '@/domain/entities/types';
import type { ThemePreference } from '@/theme/theme.types';

function formatDateTime(ms: number | null): string {
  if (ms === null) return 'Never';
  return new Date(ms).toLocaleString();
}

function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const APPEARANCE_OPTIONS: Array<{ value: ThemePreference; label: string }> = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function SettingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { repository, ready, syncService } = useDatabase();
  const syncProgress = useSyncProgress();
  const themePref = useThemeStore((s) => s.preference);
  const setThemePref = useThemeStore((s) => s.setPreference);

  const [meta, setMeta] = useState<SyncMetadataInfo | null>(null);
  const [dbSize, setDbSize] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!repository) return;
    const [m, size] = await Promise.all([
      repository.getSyncMetadata(),
      repository.estimateSizeBytes(),
    ]);
    setMeta(m);
    setDbSize(size);
  }, [repository]);

  useEffect(() => {
    if (!ready) return;
    void load();
  }, [ready, load, syncProgress?.status]);

  const handleRefresh = useCallback(async () => {
    if (!syncService) return;
    setRefreshing(true);
    try {
      await syncService.runSync({ manual: true });
    } catch {
      // error surfaces via progress listener
    } finally {
      setRefreshing(false);
      await load();
    }
  }, [syncService, load]);

  const handleReset = useCallback(() => {
    if (!repository) return;
    Alert.alert(
      'Reset local data',
      'This deletes all saved breeds, groups, and favorites. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            void repository.clearAllData().then(load);
          },
        },
      ],
    );
  }, [repository, load]);

  if (!ready || !meta) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <LoadingIndicator />
      </View>
    );
  }

  const syncing = syncProgress?.status === 'downloading' || syncProgress?.status === 'validating' || syncProgress?.status === 'checking';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={styles.headerRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={[styles.circleButton, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}
        >
          <ArrowLeft size={20} color={theme.colors.textPrimary} strokeWidth={2} />
        </Pressable>
        <RNText style={[typography.heading3, { color: theme.colors.textPrimary }]}>Settings</RNText>
        <View style={{ width: 44 }} />
      </View>

      <SettingsSection title="Appearance">
        <View style={styles.chipRow}>
          {APPEARANCE_OPTIONS.map((option) => {
            const selected = themePref === option.value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                accessibilityLabel={`Theme ${option.label}`}
                accessibilityState={{ selected }}
                onPress={() => setThemePref(option.value)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? theme.colors.primary : theme.colors.surface,
                    borderColor: selected ? theme.colors.primary : theme.colors.border,
                  },
                ]}
              >
                <RNText
                  style={[typography.caption, { color: selected ? theme.colors.onPrimary : theme.colors.textPrimary }]}
                >
                  {option.label}
                </RNText>
              </Pressable>
            );
          })}
        </View>
      </SettingsSection>

      <SettingsSection title="Synchronization">
        <MetaRow label="Last successful sync" value={formatDateTime(meta.lastSuccessfulSyncAt)} />
        <MetaRow label="Last attempt" value={formatDateTime(meta.lastAttemptAt)} />
        <MetaRow label="Status" value={meta.lastSyncStatus ?? 'Never synced'} />
        <MetaRow label="Saved breeds" value={String(meta.totalBreeds)} />
        <MetaRow label="Breed groups" value={String(meta.totalGroups)} />
        {meta.lastError ? (
          <AppText variant="bodySmall" color={(t) => t.colors.error}>
            {meta.lastError}
          </AppText>
        ) : null}
        <View style={{ marginTop: spacing.space3 }}>
          <AppButton
            label={syncing ? 'Syncing…' : 'Refresh breed data'}
            onPress={handleRefresh}
            loading={refreshing || syncing}
          />
        </View>
      </SettingsSection>

      <SettingsSection title="Storage">
        <MetaRow label="Breed database size" value={formatBytes(dbSize)} />
        <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
          Photos are loaded on demand and cached by the image layer; the figure above is the local breed database.
        </AppText>
      </SettingsSection>

      <SettingsSection title="Data">
        <View style={{ gap: spacing.space3 }}>
          <View style={styles.dangerRow}>
            <Trash2 size={18} color={theme.colors.error} strokeWidth={2} />
            <AppText variant="body" color={(t) => t.colors.error}>
              Reset local data
            </AppText>
          </View>
          <AppButton label="Reset all local data" variant="secondary" onPress={handleReset} />
        </View>
      </SettingsSection>

      <AppText variant="caption" color={(t) => t.colors.textMuted} style={{ textAlign: 'center', marginTop: spacing.space6 }}>
        Tripare · Data from dogapi.dog · Version 1.0.0
      </AppText>
    </ScrollView>
  );
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ marginBottom: spacing.space6, gap: spacing.space2 }}>
      <RNText style={[typography.heading4, { color: theme.colors.textPrimary }]}>{title}</RNText>
      <Surface padding={spacing.space4} style={{ gap: spacing.space2 }}>{children}</Surface>
    </View>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.space3 }}>
      <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>{label}</AppText>
      <AppText variant="bodySmall" style={{ textAlign: 'right', color: theme.colors.textPrimary }}>{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    padding: dimensions.screenPadding,
    paddingTop: spacing.space8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.space6,
  },
  circleButton: {
    width: 44,
    height: 44,
    borderRadius: radius.radiusFull,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.space2,
  },
  chip: {
    borderRadius: radius.radiusFull,
    borderWidth: 1,
    paddingHorizontal: spacing.space4,
    paddingVertical: spacing.space2,
  },
  dangerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.space2,
  },
});
