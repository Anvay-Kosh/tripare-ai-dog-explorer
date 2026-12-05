import React, { useCallback, useMemo } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { radius } from '@/theme/radius';
import { dimensions } from '@/theme/dimensions';
import { elevation } from '@/theme/elevation';
import { AppIcon } from '@/theme/icons';
import {
  SafeAreaScreen,
  ScrollContainer,
  SectionHeader,
} from '@/components/layout/ScreenContainer';
import {
  AppButton,
  AppText,
  Badge,
  BrandMark,
  EmptyState,
  IconButton,
  PressableScale,
  SelectionChip,
  Skeleton,
  Surface,
} from '@/components/ui';
import {
  LastSyncedLabel,
  OfflineBanner,
  SyncErrorBanner,
  SyncProgressIndicator,
} from '@/components/feedback/SyncIndicators';
import { useDatabase, useNetwork } from '@/providers/AppProviders';
import { useSyncProgress } from '@/providers/SyncStatusWatcher';
import { useRootStore } from '@/store/useRootStore';
import {
  useBreedCardsQuery,
  useFavoriteIdsQuery,
  useGroupSummariesQuery,
  useRecentlyViewedQuery,
  useSyncMetadataQuery,
  useSyncMutation,
  useToggleFavoriteMutation,
} from '@/features/breeds/hooks/useBreedQueries';
import { BreedGridCard, BreedHorizontalCard } from '@/features/breeds/components/BreedCard';
import { BreedImage } from '@/features/breeds/components/BreedImage';
import { BreedFavoriteButton } from '@/features/breeds/components/BreedFavoriteButton';

const QUICK_CATEGORIES: { label: string; apply: () => void }[] = [
  {
    label: 'Small breeds',
    apply: () => {
      const store = useRootStore.getState();
      store.resetFilters(false);
      store.toggleSize('small');
    },
  },
  {
    label: 'Family-friendly',
    apply: () => {
      const store = useRootStore.getState();
      store.resetFilters(false);
      store.setTraitThreshold('goodWithChildren', 4);
    },
  },
  {
    label: 'Apartment-friendly',
    apply: () => {
      const store = useRootStore.getState();
      store.resetFilters(false);
      store.setTraitThreshold('apartmentFriendly', 4);
    },
  },
  {
    label: 'Active companions',
    apply: () => {
      const store = useRootStore.getState();
      store.resetFilters(false);
      store.setTraitThreshold('energy', 4);
    },
  },
  {
    label: 'Low shedding',
    apply: () => {
      const store = useRootStore.getState();
      store.resetFilters(false);
      store.setTraitThreshold('maxShedding', 2);
    },
  },
];

export default function ExploreScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { ready, error: dbError } = useDatabase();
  const { isOnline } = useNetwork();
  const syncProgress = useSyncProgress();

  const { data: breedCards = [], isLoading: loadingCards } = useBreedCardsQuery();
  const { data: groups = [] } = useGroupSummariesQuery();
  const { data: favoriteIds = [] } = useFavoriteIdsQuery();
  const { data: recentlyViewed = [] } = useRecentlyViewedQuery(6);
  const { data: syncMeta } = useSyncMetadataQuery();
  const syncMutation = useSyncMutation();
  const toggleFavMutation = useToggleFavoriteMutation();

  const syncing =
    syncMutation.isPending ||
    syncProgress?.status === 'checking' ||
    syncProgress?.status === 'downloading' ||
    syncProgress?.status === 'validating' ||
    syncProgress?.status === 'enriching' ||
    syncProgress?.status === 'committing';

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const groupNameMap = useMemo(() => new Map(groups.map((g) => [g.id, g.name])), [groups]);

  // Deterministic editorial pick: first breed with an image and group assignment
  const featured = useMemo(
    () => breedCards.find((b) => b.thumbUrl && b.groupId) ?? breedCards[0] ?? null,
    [breedCards],
  );

  // Deterministic alphabetical discovery selection (never labeled "popular")
  const discoverySelection = useMemo(() => breedCards.slice(0, 10), [breedCards]);

  const handleToggleFavorite = useCallback(
    (breedId: string) => {
      toggleFavMutation.mutate({ breedId, isFavorite: favoriteSet.has(breedId) });
    },
    [toggleFavMutation, favoriteSet],
  );

  const handleRefresh = useCallback(() => {
    syncMutation.mutate(true);
  }, [syncMutation]);

  const handleQuickCategory = useCallback(
    (apply: () => void) => {
      apply();
      router.push('/(tabs)/discover');
    },
    [router],
  );

  const hasData = breedCards.length > 0;
  const showRefreshFailed =
    hasData && !syncing && isOnline && (syncProgress?.status === 'failed' || syncMutation.isError);

  if (!ready || (loadingCards && !hasData)) {
    return (
      <SafeAreaScreen>
        <View style={styles.skeletonPage}>
          <View style={styles.headerRow}>
            <Skeleton width={150} height={34} borderRadius={10} />
            <Skeleton width={44} height={44} borderRadius={22} />
          </View>
          <Skeleton width="85%" height={36} />
          <Skeleton width="70%" height={20} />
          <Skeleton width="100%" height={220} borderRadius={radius.radiusXL} />
          <View style={styles.gridRow}>
            <Skeleton width="48%" height={180} borderRadius={radius.radiusLG} />
            <Skeleton width="48%" height={180} borderRadius={radius.radiusLG} />
          </View>
        </View>
      </SafeAreaScreen>
    );
  }

  if (dbError) {
    return (
      <SafeAreaScreen>
        <EmptyState
          icon="alert"
          title="Database unavailable"
          message={dbError}
          actionLabel="Retry sync"
          onAction={handleRefresh}
        />
      </SafeAreaScreen>
    );
  }

  if (!hasData) {
    return (
      <SafeAreaScreen>
        <ScrollContainer
          refreshControl={
            <RefreshControl
              refreshing={syncing}
              onRefresh={handleRefresh}
              tintColor={theme.colors.primary}
              colors={[theme.colors.primary]}
            />
          }
        >
          <View style={styles.headerRow}>
            <BrandMark />
            <IconButton
              icon="settings"
              accessibilityLabel="Open settings"
              onPress={() => router.push('/settings')}
            />
          </View>
          <SyncProgressIndicator progress={syncProgress} />
          <EmptyState
            icon={isOnline ? 'explore' : 'offline'}
            title={syncing ? 'Building your offline library…' : 'No breeds saved yet'}
            message={
              syncing
                ? 'Downloading all dog breeds and traits once so the full encyclopedia works offline.'
                : isOnline
                  ? "We couldn't download the breed library yet. Tap retry to sync from Dog API v2."
                  : "You're offline and no saved breed catalog was found yet. Connect briefly to sync."
            }
            actionLabel={syncing ? undefined : 'Sync breeds now'}
            onAction={handleRefresh}
          />
        </ScrollContainer>
      </SafeAreaScreen>
    );
  }

  return (
    <SafeAreaScreen>
      <ScrollContainer
        refreshControl={
          <RefreshControl
            refreshing={syncing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
      >
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <BrandMark />
          </View>
          <View style={styles.headerRight}>
            <LastSyncedLabel timestampMs={syncMeta?.lastSuccessfulSyncAt ?? null} />
            <IconButton
              icon="settings"
              accessibilityLabel="Open settings"
              onPress={() => router.push('/settings')}
            />
          </View>
        </View>

        <OfflineBanner visible={!isOnline} lastSyncedAt={syncMeta?.lastSuccessfulSyncAt ?? null} />
        <SyncErrorBanner visible={showRefreshFailed} onRetry={handleRefresh} retrying={syncing} />
        <SyncProgressIndicator progress={syncProgress} />

        <View style={styles.heroBlock}>
          <AppText variant="displayMedium" accessibilityRole="header">
            Find your kind of companion.
          </AppText>
          <AppText variant="bodyLarge" color={(t) => t.colors.textSecondary}>
            Explore dog breeds and discover the personality behind every paw.
          </AppText>
        </View>

        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Search breeds, names or characteristics"
          onPress={() => router.push('/(tabs)/discover')}
          radius={radius.radiusFull}
          style={[
            styles.searchTrigger,
            elevation.subtle,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <AppIcon name="search" size={18} color={theme.colors.textMuted} />
          <AppText variant="body" color={(t) => t.colors.textMuted} style={styles.flex1}>
            Search breeds, names or characteristics
          </AppText>
        </PressableScale>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickRow}
        >
          {QUICK_CATEGORIES.map((category) => (
            <SelectionChip
              key={category.label}
              label={category.label}
              selected={false}
              onPress={() => handleQuickCategory(category.apply)}
            />
          ))}
        </ScrollView>

        {featured ? (
          <View style={styles.sectionBlock}>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={`View featured breed ${featured.name}`}
              onPress={() => router.push(`/breed/${featured.id}`)}
              radius={radius.radiusXL}
              style={[
                styles.featuredCard,
                elevation.card,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <View style={styles.featuredImageWrap}>
                <BreedImage
                  uri={featured.thumbUrl}
                  localUri={featured.localThumbPath}
                  cacheVariant="thumb"
                  style={styles.featuredImage}
                  accessibilityLabel={`${featured.name} photograph`}
                />
                <View style={styles.featuredFav}>
                  <BreedFavoriteButton
                    breedName={featured.name}
                    isFavorite={favoriteSet.has(featured.id)}
                    onToggle={() => handleToggleFavorite(featured.id)}
                  />
                </View>
              </View>
              <View style={styles.featuredBody}>
                <Badge label="Featured breed" tone="accent" />
                <AppText variant="heading2">{featured.name}</AppText>
                <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
                  {groupNameMap.get(featured.groupId ?? '') ?? 'Dog breed'} ·{' '}
                  {featured.minLife && featured.maxLife
                    ? `${featured.minLife}–${featured.maxLife} years lifespan`
                    : 'View complete profile'}
                </AppText>
                <View style={styles.featuredCta}>
                  <AppButton
                    label="View details"
                    variant="secondary"
                    onPress={() => router.push(`/breed/${featured.id}`)}
                  />
                </View>
              </View>
            </PressableScale>
          </View>
        ) : null}

        {groups.length > 0 ? (
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Breed groups"
              actionLabel="Browse all"
              onAction={() => router.push('/(tabs)/discover')}
            />
            <FlatList
              data={groups}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.horizontalList}
              renderItem={({ item }) => (
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel={`${item.name}, ${item.breedCount} breeds`}
                  onPress={() => {
                    const store = useRootStore.getState();
                    store.resetFilters(false);
                    store.toggleGroup(item.id);
                    router.push('/(tabs)/discover');
                  }}
                  radius={radius.radiusLG}
                  style={[
                    styles.groupCard,
                    elevation.subtle,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <BreedImage
                    uri={item.coverImageUrl}
                    cacheVariant="thumb"
                    style={styles.groupImage}
                    accessibilityLabel={`${item.name} representative breed`}
                  />
                  <View style={styles.groupBody}>
                    <AppText variant="heading4" numberOfLines={2} style={styles.groupTitle}>
                      {item.name}
                    </AppText>
                    <AppText variant="caption" color={(t) => t.colors.textSecondary}>
                      {item.breedCount} {item.breedCount === 1 ? 'breed' : 'breeds'}
                    </AppText>
                  </View>
                </PressableScale>
              )}
            />
          </View>
        ) : null}

        {recentlyViewed.length > 0 ? (
          <View style={styles.sectionBlock}>
            <SectionHeader title="Recently viewed" />
            <FlatList
              data={recentlyViewed}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.horizontalList}
              renderItem={({ item }) => (
                <BreedHorizontalCard
                  breed={item}
                  groupName={groupNameMap.get(item.groupId ?? '') ?? null}
                  isFavorite={favoriteSet.has(item.id)}
                  onToggleFavorite={handleToggleFavorite}
                  onPress={(id) => router.push(`/breed/${id}`)}
                />
              )}
            />
          </View>
        ) : null}

        <View style={styles.sectionBlock}>
          <SectionHeader
            title="Alphabetical directory"
            actionLabel={`All ${breedCards.length}`}
            onAction={() => router.push('/(tabs)/discover')}
          />
          <View style={styles.gridWrap}>
            {discoverySelection.map((breed) => (
              <View key={breed.id} style={styles.gridItem}>
                <BreedGridCard
                  breed={breed}
                  groupName={groupNameMap.get(breed.groupId ?? '') ?? null}
                  isFavorite={favoriteSet.has(breed.id)}
                  onToggleFavorite={handleToggleFavorite}
                  onPress={(id) => router.push(`/breed/${id}`)}
                />
              </View>
            ))}
          </View>
          <Surface padding={spacing.space4} tone="secondary" style={styles.exploreAllCard}>
            <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
              Showing {discoverySelection.length} of {breedCards.length} saved breeds.
            </AppText>
            <AppButton label="Explore all breeds" onPress={() => router.push('/(tabs)/discover')} />
          </Surface>
        </View>
      </ScrollContainer>
    </SafeAreaScreen>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  skeletonPage: {
    padding: dimensions.screenPadding,
    gap: spacing.space5,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.space2,
    marginBottom: spacing.space4,
  },
  headerLeft: {
    flexShrink: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.space2,
  },
  heroBlock: {
    gap: spacing.space2,
    marginBottom: spacing.space5,
  },
  searchTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.space3,
    borderWidth: 1,
    paddingHorizontal: spacing.space4,
    minHeight: dimensions.minTouchTarget,
    marginBottom: spacing.space4,
  },
  quickRow: {
    gap: spacing.space2,
    paddingBottom: spacing.space2,
    marginBottom: spacing.space5,
  },
  sectionBlock: {
    marginBottom: dimensions.sectionSpacing,
  },
  featuredCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  featuredImageWrap: {
    position: 'relative',
    width: '100%',
    height: dimensions.featureImageHeight,
  },
  featuredImage: {
    width: '100%',
    height: dimensions.featureImageHeight,
  },
  featuredFav: {
    position: 'absolute',
    top: spacing.space3,
    right: spacing.space3,
  },
  featuredBody: {
    padding: spacing.space4,
    gap: spacing.space2,
  },
  featuredCta: {
    alignSelf: 'flex-start',
    marginTop: spacing.space2,
  },
  horizontalList: {
    gap: spacing.space3,
  },
  groupCard: {
    width: dimensions.groupCardWidth,
    borderWidth: 1,
    overflow: 'hidden',
  },
  groupImage: {
    width: '100%',
    height: dimensions.groupImageHeight,
  },
  groupBody: {
    padding: spacing.space3,
    gap: 4,
  },
  groupTitle: {
    fontSize: 14,
    lineHeight: 19,
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.space3,
  },
  gridItem: {
    width: '48.2%',
  },
  exploreAllCard: {
    marginTop: spacing.space4,
    gap: spacing.space3,
  },
});
