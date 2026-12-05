import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text as RNText, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Settings } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { typography, spacing, radius, dimensions } from '@/theme';
import { AppText, Surface, EmptyState, LoadingIndicator, AppButton } from '@/components/ui/primitives';
import { BreedCard } from '@/components/ui/BreedCard';
import { useDatabase } from '@/providers/AppProviders';
import { useSyncProgress } from '@/providers/SyncStatusWatcher';
import { useFilterStore } from '@/store/useFilterStore';
import type { BreedCardModel, BreedGroup } from '@/domain/entities/types';

const QUICK_CATEGORIES: Array<{ label: string; apply: () => void }> = [
  {
    label: 'Small breeds',
    apply: () => {
      const store = useFilterStore.getState();
      store.reset();
      store.toggleSize('small');
    },
  },
  {
    label: 'Family-friendly',
    apply: () => {
      const store = useFilterStore.getState();
      store.reset();
      store.setTraitThreshold('goodWithChildren', 4);
    },
  },
  {
    label: 'Apartment-friendly',
    apply: () => {
      const store = useFilterStore.getState();
      store.reset();
      // apartment filter: handled via discover defaults (apartment trait >= 4)
      store.setTraitThreshold('goodWithChildren', null);
    },
  },
  {
    label: 'Active companions',
    apply: () => {
      const store = useFilterStore.getState();
      store.reset();
    },
  },
  {
    label: 'Low shedding',
    apply: () => {
      const store = useFilterStore.getState();
      store.reset();
      store.toggleCoat('short');
    },
  },
];

export default function ExploreScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { repository, ready, syncService } = useDatabase();
  const syncProgress = useSyncProgress();

  const [breedCards, setBreedCards] = useState<BreedCardModel[]>([]);
  const [groups, setGroups] = useState<BreedGroup[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!repository) return;
    setLoading(true);
    try {
      const cards = await repository.getBreedCards();
      const groupList = await repository.getGroups();
      const favIds = await repository.getFavoriteIds();
      setBreedCards(cards);
      setGroups(groupList);
      setFavorites(favIds);
    } finally {
      setLoading(false);
    }
  }, [repository]);

  useEffect(() => {
    if (!ready) return;
    void load();
  }, [ready, load]);

  const syncing = syncProgress?.status === 'downloading' || syncProgress?.status === 'validating' || syncProgress?.status === 'checking';
  const hasData = breedCards.length > 0;

  const featured = useMemo(() => breedCards.find((b) => b.thumbUrl) ?? null, [breedCards]);
  const featuredGroupName = groups.find((g) => g.id === featured?.groupId)?.name ?? null;
  const discoverySelection = useMemo(() => breedCards.slice(0, 12), [breedCards]);
  const groupNameFor = useCallback(
    (id: string | null) => groups.find((g) => g.id === id)?.name ?? null,
    [groups],
  );

  const handleToggleFavorite = useCallback(
    async (breedId: string) => {
      if (!repository) return;
      const isFav = favorites.includes(breedId);
      if (isFav) {
        await repository.removeFavorite(breedId);
        setFavorites((prev) => prev.filter((id) => id !== breedId));
      } else {
        await repository.addFavorite(breedId);
        setFavorites((prev) => [...prev, breedId]);
      }
    },
    [repository, favorites],
  );

  const handleRefresh = useCallback(async () => {
    if (!syncService) return;
    setRefreshing(true);
    try {
      await syncService.runSync({ manual: true });
    } catch {
      // sync failure surfaces through the progress listener
    } finally {
      setRefreshing(false);
      await load();
    }
  }, [syncService, load]);

  const handleQuickCategory = useCallback(
    (apply: () => void) => {
      apply();
      router.push('/(tabs)/discover');
    },
    [router],
  );

  if (loading && !hasData) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <LoadingIndicator label="Loading your saved breeds" />
      </View>
    );
  }

  if (!hasData) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <EmptyState
          title={syncing ? 'Fetching breeds…' : 'No breeds saved yet'}
          message={
            syncing
              ? 'The first synchronization is in progress. This happens once; after it finishes, everything works offline.'
              : "We couldn't load the breed library. Check your connection and try again."
          }
          actionLabel={syncing ? undefined : 'Retry'}
          onAction={handleRefresh}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing || syncing}
          onRefresh={handleRefresh}
          tintColor={theme.colors.primary}
          colors={[theme.colors.primary]}
        />
      }
    >
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <RNText style={[typography.heading2, { color: theme.colors.textPrimary }]}>Tripare</RNText>
          <AppText variant="caption" color={(t) => t.colors.textSecondary}>
            Discover the perfect companion
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open settings"
          onPress={() => router.push('/settings')}
          style={{ padding: spacing.space2 }}
        >
          <Settings size={24} color={theme.colors.textSecondary} strokeWidth={2} />
        </Pressable>
      </View>

      <View style={styles.heroBlock}>
        <RNText style={[typography.displayMedium, { color: theme.colors.textPrimary }]}>
          Find your kind of companion.
        </RNText>
        <AppText variant="bodyLarge" color={(t) => t.colors.textSecondary}>
          Explore dog breeds and discover the personality behind every paw.
        </AppText>
      </View>

      {syncProgress?.message ? (
        <Surface padding={spacing.space3} style={{ marginBottom: spacing.space5 }}>
          <AppText variant="caption" color={(t) => t.colors.textSecondary}>
            {syncProgress.message}
          </AppText>
        </Surface>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Search breeds"
        onPress={() => router.push('/(tabs)/discover')}
        style={{
          backgroundColor: theme.colors.surface,
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: radius.radiusFull,
          paddingVertical: spacing.space3,
          paddingHorizontal: spacing.space4,
          marginBottom: spacing.space5,
        }}
      >
        <AppText variant="body" color={(t) => t.colors.textMuted}>
          Search breeds, names or characteristics
        </AppText>
      </Pressable>

      <View style={styles.quickRow}>
        {QUICK_CATEGORIES.map((category) => (
          <Pressable
            key={category.label}
            accessibilityRole="button"
            accessibilityLabel={`Filter by ${category.label}`}
            onPress={() => handleQuickCategory(category.apply)}
            style={{
              backgroundColor: theme.colors.primarySoft,
              borderRadius: radius.radiusFull,
              paddingHorizontal: spacing.space4,
              paddingVertical: spacing.space2,
              marginRight: spacing.space2,
              marginBottom: spacing.space2,
            }}
          >
            <RNText style={[typography.caption, { color: theme.colors.primary }]}>{category.label}</RNText>
          </Pressable>
        ))}
      </View>

      {featured ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`View featured breed ${featured.name}`}
          onPress={() => router.push(`/breed/${featured.id}`)}
        >
          <Surface padding={0} style={{ overflow: 'hidden', marginBottom: spacing.space6 }}>
            {featured.thumbUrl ? (
              <RNImageFadeless imageUrl={featured.thumbUrl} />
            ) : null}
            <View style={{ padding: spacing.space4, gap: spacing.space2 }}>
              <AppText variant="overline" color={(t) => t.colors.accent}>
                Featured breed
              </AppText>
              <RNText style={[typography.heading3, { color: theme.colors.textPrimary }]}>{featured.name}</RNText>
              <AppText variant="caption" color={(t) => t.colors.textSecondary}>
                {featuredGroupName ?? 'Breed'}
              </AppText>
              <View style={{ alignSelf: 'flex-start', marginTop: spacing.space2 }}>
                <AppButton label="View details" onPress={() => router.push(`/breed/${featured.id}`)} variant="secondary" />
              </View>
            </View>
          </Surface>
        </Pressable>
      ) : null}

      <SectionHeader title="Breed groups" />
      <View style={styles.groupRow}>
        {groups.map((group) => {
          const count = breedCards.filter((b) => b.groupId === group.id).length;
          return (
            <Pressable
              key={group.id}
              accessibilityRole="button"
              accessibilityLabel={`${group.name}, ${count} breeds`}
              onPress={() => {
                const store = useFilterStore.getState();
                store.reset();
                store.toggleGroup(group.id);
                router.push('/(tabs)/discover');
              }}
              style={{
                backgroundColor: theme.colors.surface,
                borderWidth: 1,
                borderColor: theme.colors.border,
                borderRadius: radius.radiusMD,
                padding: spacing.space4,
                marginRight: spacing.space2,
                marginBottom: spacing.space2,
              }}
            >
              <RNText style={[typography.heading4, { color: theme.colors.textPrimary, fontSize: 14, lineHeight: 20 }]}>
                {group.name}
              </RNText>
              <AppText variant="caption" color={(t) => t.colors.textSecondary}>
                {count} breeds
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <SectionHeader title="Discover breeds" />
      <View style={styles.grid}>
        {discoverySelection.map((breed) => (
          <BreedCard
            key={breed.id}
            breed={breed}
            groupName={groupNameFor(breed.groupId)}
            isFavorite={favorites.includes(breed.id)}
            onToggleFavorite={handleToggleFavorite}
            onPress={(id) => router.push(`/breed/${id}`)}
            width={'48%' as unknown as number | undefined}
          />
        ))}
      </View>

      <View style={{ height: spacing.space8 }} />
    </ScrollView>
  );
}

function SectionHeader({ title }: { title: string }) {
  const theme = useTheme();
  return (
    <View style={{ marginBottom: spacing.space3, marginTop: spacing.space2 }}>
      <RNText style={[typography.heading3, { color: theme.colors.textPrimary }]}>{title}</RNText>
    </View>
  );
}

function RNImageFadeless({ imageUrl }: { imageUrl: string }) {
  const theme = useTheme();
  return (
    <View style={{ backgroundColor: theme.colors.surfaceSecondary }}>
      <ExpoImageWrapper imageUrl={imageUrl} />
    </View>
  );
}

function ExpoImageWrapper({ imageUrl }: { imageUrl: string }) {
  const { Image: ExpoImage } = require('expo-image') as typeof import('expo-image');
  return (
    <ExpoImage
      source={{ uri: imageUrl }}
      style={{ width: '100%', height: dimensions.featureImageHeight }}
      contentFit="cover"
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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
  heroBlock: {
    marginBottom: spacing.space5,
    gap: spacing.space2,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.space5,
  },
  groupRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.space6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.space4,
  },
});
