import React, { useCallback, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { spacing } from '@/theme/spacing';
import { dimensions } from '@/theme/dimensions';
import { SafeAreaScreen } from '@/components/layout/ScreenContainer';
import { AppText, EmptyState, IconButton, LoadingIndicator } from '@/components/ui';
import { OfflineBanner } from '@/components/feedback/SyncIndicators';
import { useNetwork } from '@/providers/AppProviders';
import { useRootStore } from '@/store/useRootStore';
import {
  useFavoriteCardsQuery,
  useGroupSummariesQuery,
  useSyncMetadataQuery,
  useToggleFavoriteMutation,
} from '@/features/breeds/hooks/useBreedQueries';
import { BreedGridCard, BreedListItem } from '@/features/breeds/components/BreedCard';

export default function FavoritesScreen() {
  const router = useRouter();
  const { isOnline } = useNetwork();
  const viewMode = useRootStore((s) => s.viewMode);
  const setViewMode = useRootStore((s) => s.setViewMode);

  const { data: favorites = [], isLoading } = useFavoriteCardsQuery();
  const { data: groups = [] } = useGroupSummariesQuery();
  const { data: syncMeta } = useSyncMetadataQuery();
  const toggleFavMutation = useToggleFavoriteMutation();

  const groupNameMap = useMemo(() => new Map(groups.map((g) => [g.id, g.name])), [groups]);

  const handleRemoveFavorite = useCallback(
    (breedId: string) => {
      toggleFavMutation.mutate({ breedId, isFavorite: true });
    },
    [toggleFavMutation],
  );

  return (
    <SafeAreaScreen>
      <View style={styles.header}>
        <View style={styles.titleCol}>
          <AppText variant="heading2" accessibilityRole="header">
            Favorites
          </AppText>
          <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
            {favorites.length === 0
              ? 'Saved companions available offline'
              : `${favorites.length} saved ${favorites.length === 1 ? 'breed' : 'breeds'}`}
          </AppText>
        </View>
        {favorites.length > 0 ? (
          <IconButton
            icon={viewMode === 'grid' ? 'list' : 'grid'}
            accessibilityLabel={viewMode === 'grid' ? 'Switch to compact list' : 'Switch to grid'}
            onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
          />
        ) : null}
      </View>

      <View style={styles.bannerWrap}>
        <OfflineBanner visible={!isOnline} lastSyncedAt={syncMeta?.lastSuccessfulSyncAt ?? null} />
      </View>

      {isLoading ? (
        <LoadingIndicator label="Loading favorites" />
      ) : (
        <FlashList
          key={viewMode}
          data={favorites}
          numColumns={viewMode === 'grid' ? 2 : 1}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) =>
            viewMode === 'grid' ? (
              <View style={styles.gridCell}>
                <BreedGridCard
                  breed={item}
                  groupName={groupNameMap.get(item.groupId ?? '') ?? null}
                  isFavorite
                  onToggleFavorite={handleRemoveFavorite}
                  onPress={(id) => router.push(`/breed/${id}`)}
                />
              </View>
            ) : (
              <View style={styles.listCell}>
                <BreedListItem
                  breed={item}
                  groupName={groupNameMap.get(item.groupId ?? '') ?? null}
                  isFavorite
                  onToggleFavorite={handleRemoveFavorite}
                  onPress={(id) => router.push(`/breed/${id}`)}
                />
              </View>
            )
          }
          ListEmptyComponent={
            <EmptyState
              icon="favorites"
              title="No favorites yet"
              message="Your favorite companions will appear here."
              actionLabel="Explore breeds"
              onAction={() => router.push('/(tabs)')}
            />
          }
        />
      )}
    </SafeAreaScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions.screenPadding,
    paddingTop: spacing.space2,
    paddingBottom: spacing.space3,
  },
  titleCol: {
    gap: 2,
  },
  bannerWrap: {
    paddingHorizontal: dimensions.screenPadding,
  },
  listContent: {
    paddingHorizontal: dimensions.screenPadding - spacing.space1,
    paddingTop: spacing.space2,
    paddingBottom: spacing.space10,
  },
  gridCell: {
    flex: 1,
    paddingHorizontal: spacing.space1,
    paddingBottom: spacing.space3,
  },
  listCell: {
    paddingHorizontal: spacing.space1,
    paddingBottom: spacing.space3,
  },
});
