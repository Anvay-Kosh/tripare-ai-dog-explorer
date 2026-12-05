import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { radius } from '@/theme/radius';
import { dimensions } from '@/theme/dimensions';
import { SafeAreaScreen } from '@/components/layout/ScreenContainer';
import {
  AppText,
  EmptyState,
  IconButton,
  PressableScale,
  SearchInput,
  SelectionChip,
  Skeleton,
} from '@/components/ui';
import { AppIcon } from '@/theme/icons';
import { OfflineBanner } from '@/components/feedback/SyncIndicators';
import { useNetwork } from '@/providers/AppProviders';
import { useRootStore } from '@/store/useRootStore';
import {
  useFavoriteIdsQuery,
  useFilteredBreedsQuery,
  useGroupSummariesQuery,
  useSyncMetadataQuery,
  useSyncMutation,
  useToggleFavoriteMutation,
} from '@/features/breeds/hooks/useBreedQueries';
import {
  BreedGridCard,
  BreedGroupHeader,
  BreedListItem,
} from '@/features/breeds/components/BreedCard';
import { FilterBottomSheet } from '@/features/discovery/filters/FilterBottomSheet';
import {
  ActiveFilterSummary,
  SortSelectorSheet,
} from '@/features/discovery/components/SortAndFilterBar';
import type { BreedCardModel } from '@/domain/entities/types';

type DiscoverListItem =
  | { kind: 'header'; key: string; title: string; count: number }
  | { kind: 'gridRow'; key: string; left: BreedCardModel; right: BreedCardModel | null }
  | { kind: 'listRow'; key: string; breed: BreedCardModel };

export default function DiscoverScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { isOnline } = useNetwork();

  const searchQuery = useRootStore((s) => s.searchQuery);
  const groupIds = useRootStore((s) => s.groupIds);
  const sizes = useRootStore((s) => s.sizes);
  const coats = useRootStore((s) => s.coats);
  const hypoallergenic = useRootStore((s) => s.hypoallergenic);
  const traitThresholds = useRootStore((s) => s.traitThresholds);
  const sort = useRootStore((s) => s.sort);
  const viewMode = useRootStore((s) => s.viewMode);
  const groupByGroup = useRootStore((s) => s.groupByGroup);
  const recentSearches = useRootStore((s) => s.recentSearches);
  const activeCount = useRootStore((s) => s.activeFilterCount());

  const setSearchQuery = useRootStore((s) => s.setSearchQuery);
  const addRecentSearch = useRootStore((s) => s.addRecentSearch);
  const setViewMode = useRootStore((s) => s.setViewMode);
  const setGroupByGroup = useRootStore((s) => s.setGroupByGroup);
  const resetFilters = useRootStore((s) => s.resetFilters);

  const [debouncedQuery, setDebouncedQuery] = useState(searchQuery);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      if (searchQuery.trim().length >= 3) {
        addRecentSearch(searchQuery);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [searchQuery, addRecentSearch]);

  const filterParams = useMemo(
    () => ({
      groupIds,
      sizes,
      coats,
      hypoallergenic,
      traitThresholds,
    }),
    [groupIds, sizes, coats, hypoallergenic, traitThresholds],
  );

  const { data: results = [], isLoading } = useFilteredBreedsQuery(
    debouncedQuery,
    filterParams,
    sort,
  );
  const { data: groups = [] } = useGroupSummariesQuery();
  const { data: favoriteIds = [] } = useFavoriteIdsQuery();
  const { data: syncMeta } = useSyncMetadataQuery();
  const syncMutation = useSyncMutation();
  const toggleFavMutation = useToggleFavoriteMutation();

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const groupNameMap = useMemo(() => new Map(groups.map((g) => [g.id, g.name])), [groups]);

  const handleToggleFavorite = useCallback(
    (breedId: string) => {
      toggleFavMutation.mutate({ breedId, isFavorite: favoriteSet.has(breedId) });
    },
    [toggleFavMutation, favoriteSet],
  );

  const listItems = useMemo<DiscoverListItem[]>(() => {
    if (results.length === 0) return [];

    if (!groupByGroup) {
      if (viewMode === 'list') {
        return results.map((breed) => ({ kind: 'listRow', key: breed.id, breed }));
      }
      const rows: DiscoverListItem[] = [];
      for (let i = 0; i < results.length; i += 2) {
        const left = results[i];
        if (!left) continue;
        rows.push({
          kind: 'gridRow',
          key: `row-${left.id}`,
          left,
          right: results[i + 1] ?? null,
        });
      }
      return rows;
    }

    const buckets = new Map<string, { title: string; items: BreedCardModel[] }>();
    for (const g of groups) {
      buckets.set(g.id, { title: g.name, items: [] });
    }
    const uncategorized: BreedCardModel[] = [];

    for (const breed of results) {
      if (breed.groupId && buckets.has(breed.groupId)) {
        buckets.get(breed.groupId)!.items.push(breed);
      } else {
        uncategorized.push(breed);
      }
    }

    const flattened: DiscoverListItem[] = [];
    for (const [gid, bucket] of buckets.entries()) {
      if (bucket.items.length === 0) continue;
      flattened.push({
        kind: 'header',
        key: `hdr-${gid}`,
        title: bucket.title,
        count: bucket.items.length,
      });
      if (viewMode === 'list') {
        for (const breed of bucket.items) {
          flattened.push({ kind: 'listRow', key: breed.id, breed });
        }
      } else {
        for (let i = 0; i < bucket.items.length; i += 2) {
          const left = bucket.items[i];
          if (!left) continue;
          flattened.push({
            kind: 'gridRow',
            key: `row-${gid}-${left.id}`,
            left,
            right: bucket.items[i + 1] ?? null,
          });
        }
      }
    }

    if (uncategorized.length > 0) {
      flattened.push({
        kind: 'header',
        key: 'hdr-other',
        title: 'Other Breeds',
        count: uncategorized.length,
      });
      if (viewMode === 'list') {
        for (const breed of uncategorized) {
          flattened.push({ kind: 'listRow', key: breed.id, breed });
        }
      } else {
        for (let i = 0; i < uncategorized.length; i += 2) {
          const left = uncategorized[i];
          if (!left) continue;
          flattened.push({
            kind: 'gridRow',
            key: `row-other-${left.id}`,
            left,
            right: uncategorized[i + 1] ?? null,
          });
        }
      }
    }

    return flattened;
  }, [results, groups, groupByGroup, viewMode]);

  return (
    <SafeAreaScreen>
      <View style={[styles.header, { borderBottomColor: theme.colors.divider }]}>
        <View style={styles.titleRow}>
          <View style={styles.titleCopy}>
            <AppText variant="heading2" accessibilityRole="header">
              Discover breeds
            </AppText>
            <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
              Find a breed that matches your lifestyle.
            </AppText>
          </View>
          <IconButton
            icon={viewMode === 'grid' ? 'list' : 'grid'}
            accessibilityLabel={viewMode === 'grid' ? 'Switch to compact list' : 'Switch to grid'}
            onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
          />
        </View>

        <OfflineBanner visible={!isOnline} lastSyncedAt={syncMeta?.lastSuccessfulSyncAt ?? null} />

        <SearchInput
          testID="discover-search-input"
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search name, alternate names, or traits"
          accessibilityLabel="Search breeds"
        />

        {searchQuery.length === 0 && recentSearches.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recentRow}
          >
            {recentSearches.map((term) => (
              <SelectionChip
                key={term}
                label={term}
                selected={false}
                onPress={() => setSearchQuery(term)}
              />
            ))}
          </ScrollView>
        ) : null}

        <View style={styles.toolbar}>
          <PressableScale
            testID="open-filters-button"
            accessibilityRole="button"
            accessibilityLabel={`Open filters, ${activeCount} active`}
            onPress={() => setFiltersOpen(true)}
            radius={radius.radiusFull}
            style={[
              styles.toolbarPill,
              {
                backgroundColor: activeCount > 0 ? theme.colors.primarySoft : theme.colors.surface,
                borderColor: activeCount > 0 ? theme.colors.primary : theme.colors.border,
              },
            ]}
          >
            <AppIcon name="filter" size={16} color={theme.colors.primary} />
            <AppText variant="caption" color={(t) => t.colors.primary}>
              Filters{activeCount > 0 ? ` (${activeCount})` : ''}
            </AppText>
          </PressableScale>

          <PressableScale
            testID="toggle-grouped-button"
            accessibilityRole="button"
            accessibilityLabel={groupByGroup ? 'Grouped by breed group' : 'Flat list order'}
            accessibilityState={{ selected: groupByGroup }}
            onPress={() => setGroupByGroup(!groupByGroup)}
            radius={radius.radiusFull}
            style={[
              styles.toolbarPill,
              {
                backgroundColor: groupByGroup ? theme.colors.primarySoft : theme.colors.surface,
                borderColor: groupByGroup ? theme.colors.primary : theme.colors.border,
              },
            ]}
          >
            <AppIcon
              name="layers"
              size={15}
              color={groupByGroup ? theme.colors.primary : theme.colors.textPrimary}
            />
            <AppText
              variant="caption"
              color={(t) => (groupByGroup ? t.colors.primary : t.colors.textPrimary)}
            >
              Grouped
            </AppText>
          </PressableScale>

          <PressableScale
            testID="open-sort-button"
            accessibilityRole="button"
            accessibilityLabel="Sort breeds"
            onPress={() => setSortOpen(true)}
            radius={radius.radiusFull}
            style={[
              styles.toolbarPill,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <AppIcon name="sort" size={15} color={theme.colors.textPrimary} />
            <AppText variant="caption">
              {sort === 'name' ? 'Name' : sort === 'life' ? 'Life' : 'Weight'}
            </AppText>
          </PressableScale>

          <AppText
            variant="caption"
            color={(t) => t.colors.textSecondary}
            accessibilityLabel={`${results.length} matching breeds`}
            style={styles.countText}
          >
            {results.length}
          </AppText>
        </View>

        <ActiveFilterSummary groups={groups} />
      </View>

      {isLoading && results.length === 0 ? (
        <View style={styles.skeletonGrid}>
          <View style={styles.skeletonRow}>
            <Skeleton width="48%" height={190} borderRadius={radius.radiusLG} />
            <Skeleton width="48%" height={190} borderRadius={radius.radiusLG} />
          </View>
          <View style={styles.skeletonRow}>
            <Skeleton width="48%" height={190} borderRadius={radius.radiusLG} />
            <Skeleton width="48%" height={190} borderRadius={radius.radiusLG} />
          </View>
        </View>
      ) : (
        <FlashList
          testID="discover-breeds-list"
          data={listItems}
          keyExtractor={(item) => item.key}
          getItemType={(item) => item.kind}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={syncMutation.isPending}
              onRefresh={() => syncMutation.mutate(true)}
              tintColor={theme.colors.primary}
              colors={[theme.colors.primary]}
            />
          }
          renderItem={({ item }) => {
            if (item.kind === 'header') {
              return (
                <View style={styles.sectionHeaderWrap}>
                  <BreedGroupHeader title={item.title} count={item.count} />
                </View>
              );
            }
            if (item.kind === 'listRow') {
              return (
                <View style={styles.listCell}>
                  <BreedListItem
                    breed={item.breed}
                    groupName={groupNameMap.get(item.breed.groupId ?? '') ?? null}
                    isFavorite={favoriteSet.has(item.breed.id)}
                    onToggleFavorite={handleToggleFavorite}
                    onPress={(id) => router.push(`/breed/${id}`)}
                  />
                </View>
              );
            }
            return (
              <View style={styles.gridRowPair}>
                <View style={styles.gridCol}>
                  <BreedGridCard
                    breed={item.left}
                    groupName={groupNameMap.get(item.left.groupId ?? '') ?? null}
                    isFavorite={favoriteSet.has(item.left.id)}
                    onToggleFavorite={handleToggleFavorite}
                    onPress={(id) => router.push(`/breed/${id}`)}
                  />
                </View>
                <View style={styles.gridCol}>
                  {item.right ? (
                    <BreedGridCard
                      breed={item.right}
                      groupName={groupNameMap.get(item.right.groupId ?? '') ?? null}
                      isFavorite={favoriteSet.has(item.right.id)}
                      onToggleFavorite={handleToggleFavorite}
                      onPress={(id) => router.push(`/breed/${id}`)}
                    />
                  ) : null}
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <EmptyState
              icon="search"
              title="No breeds match"
              message="Try adjusting your search keywords or resetting active filters."
              actionLabel="Reset filters"
              onAction={() => resetFilters(false)}
            />
          }
        />
      )}

      <FilterBottomSheet
        visible={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        groups={groups}
        resultCount={results.length}
      />

      <SortSelectorSheet visible={sortOpen} onClose={() => setSortOpen(false)} />
    </SafeAreaScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: dimensions.screenPadding,
    paddingTop: spacing.space2,
    paddingBottom: spacing.space3,
    borderBottomWidth: 1,
    gap: spacing.space3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.space3,
  },
  titleCopy: {
    flex: 1,
    gap: 2,
  },
  recentRow: {
    gap: spacing.space2,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.space2,
  },
  toolbarPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: spacing.space3,
    minHeight: 38,
  },
  countText: {
    flex: 1,
    textAlign: 'right',
  },
  skeletonGrid: {
    padding: dimensions.screenPadding,
    gap: spacing.space4,
  },
  skeletonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  listContent: {
    paddingHorizontal: dimensions.screenPadding,
    paddingTop: spacing.space3,
    paddingBottom: spacing.space10,
  },
  sectionHeaderWrap: {
    paddingTop: spacing.space2,
    paddingBottom: spacing.space1,
  },
  gridRowPair: {
    flexDirection: 'row',
    gap: spacing.space3,
    marginBottom: spacing.space3,
  },
  gridCol: {
    flex: 1,
  },
  listCell: {
    marginBottom: spacing.space3,
  },
});
