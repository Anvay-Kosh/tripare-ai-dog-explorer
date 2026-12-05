import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/ThemeProvider';
import { dimensions } from '@/theme';
import { EmptyState, LoadingIndicator } from '@/components/ui/primitives';
import { BreedCard } from '@/components/ui/BreedCard';
import { useDatabase } from '@/providers/AppProviders';
import type { BreedCardModel, BreedGroup } from '@/domain/entities/types';

export default function FavoritesScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { repository, ready, syncService } = useDatabase();
  const [favorites, setFavorites] = useState<BreedCardModel[]>([]);
  const [groups, setGroups] = useState<BreedGroup[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!repository) return;
    setLoading(true);
    try {
      const [cards, groupList] = await Promise.all([
        repository.getFavoriteCards(),
        repository.getGroups(),
      ]);
      setFavorites(cards);
      setGroups(groupList);
    } finally {
      setLoading(false);
    }
  }, [repository]);

  useEffect(() => {
    if (!ready) return;
    void load();
  }, [ready, load, syncService?.getProgress().status]);

  const handleToggleFavorite = useCallback(
    async (breedId: string) => {
      if (!repository) return;
      await repository.removeFavorite(breedId);
      setFavorites((prev) => prev.filter((b) => b.id !== breedId));
    },
    [repository],
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <LoadingIndicator label="Loading favorites" />
      </View>
    );
  }

  const groupNameMap = new Map(groups.map((g) => [g.id, g.name]));

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.gridContent}
        columnWrapperStyle={styles.gridColumn}
        renderItem={({ item }) => (
          <BreedCard
            breed={item}
            groupName={groupNameMap.get(item.groupId ?? '') ?? null}
            isFavorite
            onToggleFavorite={handleToggleFavorite}
            onPress={(id) => router.push(`/breed/${id}`)}
            width={160}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title="No favorites yet"
            message="Your favorite companions will appear here."
            actionLabel="Explore breeds"
            onAction={() => router.push('/(tabs)/index')}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gridContent: {
    padding: dimensions.screenPadding,
    paddingTop: spacingPadTop(),
    gap: spacingGap(),
  },
  gridColumn: {
    justifyContent: 'space-between',
  },
});

function spacingPadTop() {
  return 24;
}

function spacingGap() {
  return 16;
}
