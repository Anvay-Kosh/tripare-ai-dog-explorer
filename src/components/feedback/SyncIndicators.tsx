import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { radius } from '@/theme/radius';
import { AppIcon } from '@/theme/icons';
import { AppText } from '@/components/ui/Text';
import { Surface } from '@/components/ui/Surface';
import { AppButton, Badge } from '@/components/ui/Button';
import type { SyncProgress } from '@/domain/entities/types';

export function formatRelativeTime(timestampMs: number | null): string {
  if (timestampMs === null) return 'Not synced yet';
  const diffMs = Math.max(0, Date.now() - timestampMs);
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return 'Synced just now';
  if (mins < 60) return `Last synced ${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Last synced ${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `Last synced ${days}d ago`;
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function LastSyncedLabel({ timestampMs }: { timestampMs: number | null }) {
  return (
    <AppText variant="caption" color={(t) => t.colors.textSecondary}>
      {formatRelativeTime(timestampMs)}
    </AppText>
  );
}

export function OfflineStatus({ isOnline }: { isOnline: boolean }) {
  return (
    <Badge label={isOnline ? 'Online' : 'Offline mode'} tone={isOnline ? 'success' : 'warning'} />
  );
}

export function OfflineBanner({
  visible,
  lastSyncedAt,
}: {
  visible: boolean;
  lastSyncedAt: number | null;
}) {
  const theme = useTheme();
  if (!visible) return null;

  return (
    <Surface
      tone="secondary"
      padding={spacing.space3}
      borderRadius={radius.radiusMD}
      style={styles.banner}
      accessible
      accessibilityRole="text"
      accessibilityLiveRegion="polite"
      accessibilityLabel={`You are offline. Showing saved breeds.${lastSyncedAt !== null ? ` ${formatRelativeTime(lastSyncedAt)}.` : ''}`}
    >
      <View style={styles.bannerRow}>
        <AppIcon name="offline" size={18} color={theme.colors.warning} />
        <View style={styles.bannerCopy}>
          <AppText variant="caption" color={(t) => t.colors.textPrimary}>
            You&apos;re offline. Showing saved breeds.
          </AppText>
          {lastSyncedAt !== null ? (
            <AppText variant="caption" color={(t) => t.colors.textSecondary}>
              {formatRelativeTime(lastSyncedAt)}
            </AppText>
          ) : null}
        </View>
      </View>
    </Surface>
  );
}

export function SyncErrorBanner({
  visible,
  onRetry,
  retrying = false,
}: {
  visible: boolean;
  onRetry: () => void;
  retrying?: boolean;
}) {
  const theme = useTheme();
  if (!visible) return null;

  return (
    <Surface
      tone="accentSoft"
      padding={spacing.space3}
      borderRadius={radius.radiusMD}
      style={styles.banner}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <View style={styles.bannerRow}>
        <AppIcon name="alert" size={18} color={theme.colors.error} />
        <AppText variant="caption" style={styles.bannerCopy} color={(t) => t.colors.textPrimary}>
          Couldn&apos;t update breeds. Your saved library is still available.
        </AppText>
        <RetrySyncButton onPress={onRetry} loading={retrying} />
      </View>
    </Surface>
  );
}

export function RetrySyncButton({
  onPress,
  loading = false,
}: {
  onPress: () => void;
  loading?: boolean;
}) {
  return (
    <View style={styles.retryWrap}>
      <AppButton label="Retry" variant="secondary" onPress={onPress} loading={loading} />
    </View>
  );
}

export function SyncProgressIndicator({ progress }: { progress: SyncProgress | null }) {
  const theme = useTheme();
  if (
    !progress ||
    (progress.status !== 'checking' &&
      progress.status !== 'downloading' &&
      progress.status !== 'validating' &&
      progress.status !== 'enriching' &&
      progress.status !== 'committing')
  ) {
    return null;
  }

  const ratio =
    progress.expectedBreeds && progress.expectedBreeds > 0
      ? Math.min(1, progress.receivedBreeds / progress.expectedBreeds)
      : progress.totalPages && progress.totalPages > 0
        ? Math.min(1, progress.currentPage / progress.totalPages)
        : 0.2;

  return (
    <Surface tone="primarySoft" padding={spacing.space3} style={styles.banner}>
      <View style={styles.progressHeader}>
        <AppText variant="caption" color={(t) => t.colors.primary}>
          {progress.message ?? 'Synchronizing breed library…'}
        </AppText>
        {progress.expectedBreeds ? (
          <AppText variant="caption" color={(t) => t.colors.textSecondary}>
            {progress.receivedBreeds}/{progress.expectedBreeds}
          </AppText>
        ) : null}
      </View>
      <View
        style={[styles.track, { backgroundColor: theme.colors.surface }]}
        accessibilityRole="progressbar"
        accessibilityLabel={progress.message ?? 'Synchronizing breed library'}
        accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }}
      >
        <View
          style={[
            styles.fill,
            { backgroundColor: theme.colors.primary, width: `${Math.round(ratio * 100)}%` },
          ]}
        />
      </View>
    </Surface>
  );
}

export function SyncStatusCard({
  isOnline,
  lastSyncedAt,
  totalBreeds,
  totalGroups,
  progress,
}: {
  isOnline: boolean;
  lastSyncedAt: number | null;
  totalBreeds: number;
  totalGroups: number;
  progress: SyncProgress | null;
}) {
  return (
    <Surface padding={spacing.space4} style={styles.statusCard}>
      <View style={styles.statusTop}>
        <OfflineStatus isOnline={isOnline} />
        <LastSyncedLabel timestampMs={lastSyncedAt} />
      </View>
      <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
        {totalBreeds} breeds across {totalGroups} groups saved locally
      </AppText>
      <SyncProgressIndicator progress={progress} />
    </Surface>
  );
}

export function CacheUsageIndicator({
  usedBytes,
  maxBytes,
}: {
  usedBytes: number;
  maxBytes: number;
}) {
  const theme = useTheme();
  const ratio = maxBytes > 0 ? Math.min(1, usedBytes / maxBytes) : 0;

  return (
    <View style={styles.cacheWrap}>
      <View style={styles.progressHeader}>
        <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
          Managed image cache
        </AppText>
        <AppText variant="caption" color={(t) => t.colors.textPrimary}>
          {formatBytes(usedBytes)} / {formatBytes(maxBytes)}
        </AppText>
      </View>
      <View style={[styles.track, { backgroundColor: theme.colors.surfaceSecondary }]}>
        <View
          style={[
            styles.fill,
            { backgroundColor: theme.colors.primary, width: `${Math.round(ratio * 100)}%` },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginBottom: spacing.space3,
    gap: spacing.space2,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.space3,
  },
  bannerCopy: {
    flex: 1,
    gap: 2,
  },
  retryWrap: {
    minWidth: 88,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
  statusCard: {
    gap: spacing.space2,
  },
  statusTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cacheWrap: {
    gap: spacing.space2,
  },
});
