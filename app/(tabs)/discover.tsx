import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text as RNText,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SlidersHorizontal, Search, X } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { typography, spacing, radius, dimensions } from '@/theme';
import { AppText, AppButton, EmptyState, LoadingIndicator } from '@/components/ui/primitives';
import { BreedCard } from '@/components/ui/BreedCard';
import { useDatabase } from '@/providers/AppProviders';
import { useFilterStore } from '@/store/useFilterStore';
import type {
  BreedCardModel,
  BreedGroup,
  CoatOption,
  HypoallergenicFilter,
  SizeBucket,
} from '@/domain/entities/types';

const SIZE_OPTIONS: Array<{ value: SizeBucket; label: string }> = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
  { value: 'giant', label: 'Giant' },
];

const COAT_OPTIONS: Array<{ value: CoatOption; label: string }> = [
  { value: 'short', label: 'Short' },
  { value: 'medium', label: 'Medium' },
  { value: 'long', label: 'Long' },
  { value: 'wire', label: 'Wire' },
];

const HYPO_OPTIONS: Array<{ value: HypoallergenicFilter; label: string }> = [
  { value: 'any', label: 'Any' },
  { value: 'yes', label: 'Hypoallergenic' },
  { value: 'no', label: 'Not hypoallergenic' },
];

const TRAIT_OPTIONS: Array<{ key: 'goodWithChildren' | 'goodWithDogs' | 'goodWithStrangers'; label: string }> = [
  { key: 'goodWithChildren', label: 'Good with children' },
  { key: 'goodWithDogs', label: 'Good with dogs' },
  { key: 'goodWithStrangers', label: 'Good with strangers' },
];

export default function DiscoverScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { repository, ready } = useDatabase();
  const filters = useFilterStore();
  const [allCards, setAllCards] = useState<BreedCardModel[]>([]);
  const [groups, setGroups] = useState<BreedGroup[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [debouncedQuery, setDebouncedQuery] = useState(filters.searchQuery);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(filters.searchQuery), 300);
    return () => clearTimeout(timer);
  }, [filters.searchQuery]);

  useEffect(() => {
    if (!ready || !repository) return;
    (async () => {
      try {
        const [cards, groupList, favIds] = await Promise.all([
          repository.getBreedCards(),
          repository.getGroups(),
          repository.getFavoriteIds(),
        ]);
        setAllCards(cards);
        setGroups(groupList);
        setFavorites(favIds);
      } finally {
        setLoading(false);
      }
    })();
  }, [ready, repository]);

  const results = useMemo(() => {
    let list = allCards;
    if (debouncedQuery.trim().length > 0) {
      const q = debouncedQuery.trim().toLowerCase();
      list = list.filter(
        (b) => b.name.toLowerCase().includes(q)
      );
    }
    if (filters.groupIds.length > 0) {
      list = list.filter((b) => b.groupId !== null && filters.groupIds.includes(b.groupId));
    }
    if (filters.sizes.length > 0) {
      list = list.filter((b) => b.sizeLabel !== 'unknown' && filters.sizes.includes(b.sizeLabel));
    }
    return list;
  }, [allCards, debouncedQuery, filters.groupIds, filters.sizes]);

  const groupNameMap = useMemo(() => new Map(groups.map((g) => [g.id, g.name])), [groups]);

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

  const activeCount = filters.activeFilterCount();

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <LoadingIndicator label="Loading breeds" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <RNText style={[typography.heading3, { color: theme.colors.textPrimary }]}>Discover breeds</RNText>
        <AppText variant="caption" color={(t) => t.colors.textSecondary}>
          Find a breed that matches your lifestyle.
        </AppText>

        <View
          style={[
            styles.searchBox,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}
        >
          <Search size={18} color={theme.colors.textMuted} strokeWidth={2} />
          <TextInput
            accessibilityLabel="Search breeds"
            placeholder="Search by name"
            placeholderTextColor={theme.colors.textMuted}
            value={filters.searchQuery}
            onChangeText={filters.setSearchQuery}
            style={[typography.body, { color: theme.colors.textPrimary, flex: 1 }]}
          />
          {filters.searchQuery.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => filters.setSearchQuery('')}
              hitSlop={10}
            >
              <X size={18} color={theme.colors.textMuted} strokeWidth={2} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.toolbar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open filters, ${activeCount} active`}
            onPress={() => setFiltersOpen(true)}
            style={[
              styles.filterButton,
              { backgroundColor: activeCount > 0 ? theme.colors.primarySoft : theme.colors.surface, borderColor: theme.colors.border },
            ]}
          >
            <SlidersHorizontal size={18} color={theme.colors.primary} strokeWidth={2} />
            <RNText style={[typography.caption, { color: theme.colors.primary }]}>
              Filters{activeCount > 0 ? ` (${activeCount})` : ''}
            </RNText>
          </Pressable>
          <AppText variant="caption" color={(t) => t.colors.textSecondary} style={{ flex: 1, textAlign: 'right' }}>
            {results.length} breeds
          </AppText>
        </View>
      </View>

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.gridContent}
        columnWrapperStyle={styles.gridColumn}
        renderItem={({ item }) => (
          <BreedCard
            breed={item}
            groupName={groupNameMap.get(item.groupId ?? '') ?? null}
            isFavorite={favorites.includes(item.id)}
            onToggleFavorite={handleToggleFavorite}
            onPress={(id) => router.push(`/breed/${id}`)}
            width={160}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title="No breeds match"
            message="Try clearing the search or removing some filters."
            actionLabel="Reset filters"
            onAction={() => {
              filters.reset();
              filters.setSearchQuery('');
            }}
          />
        }
      />

      <Modal visible={filtersOpen} transparent animationType="slide" onRequestClose={() => setFiltersOpen(false)}>
        <View style={[styles.sheetOverlay, { backgroundColor: theme.colors.overlay }]}>
          <View style={[styles.sheet, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.sheetHeader}>
              <RNText style={[typography.heading4, { color: theme.colors.textPrimary }]}>Refine your search</RNText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close filters"
                onPress={() => setFiltersOpen(false)}
                hitSlop={10}
              >
                <X size={22} color={theme.colors.textSecondary} strokeWidth={2} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={{ padding: spacing.space4, gap: spacing.space5 }}>
              <FilterSection title="Breed group">
                <View style={styles.chipRow}>
                  {groups.map((group) => {
                    const selected = filters.groupIds.includes(group.id);
                    return (
                      <Chip
                        key={group.id}
                        label={group.name}
                        selected={selected}
                        onPress={() => filters.toggleGroup(group.id)}
                      />
                    );
                  })}
                </View>
              </FilterSection>

              <FilterSection title="Size">
                <View style={styles.chipRow}>
                  {SIZE_OPTIONS.map((option) => (
                    <Chip
                      key={option.value}
                      label={option.label}
                      selected={filters.sizes.includes(option.value)}
                      onPress={() => filters.toggleSize(option.value)}
                    />
                  ))}
                </View>
              </FilterSection>

              <FilterSection title="Coat">
                <View style={styles.chipRow}>
                  {COAT_OPTIONS.map((option) => (
                    <Chip
                      key={option.value}
                      label={option.label}
                      selected={filters.coats.includes(option.value)}
                      onPress={() => filters.toggleCoat(option.value)}
                    />
                  ))}
                </View>
              </FilterSection>

              <FilterSection title="Hypoallergenic">
                <View style={styles.chipRow}>
                  {HYPO_OPTIONS.map((option) => (
                    <Chip
                      key={option.value}
                      label={option.label}
                      selected={filters.hypoallergenic === option.value}
                      onPress={() => filters.setHypoallergenic(option.value)}
                    />
                  ))}
                </View>
              </FilterSection>

              <FilterSection title="Traits (minimum score)">
                <View style={{ gap: spacing.space3 }}>
                  {TRAIT_OPTIONS.map((option) => {
                    const value = filters.traitThresholds[option.key];
                    return (
                      <View key={option.key} style={{ gap: spacing.space1 }}>
                        <RNText style={[typography.caption, { color: theme.colors.textSecondary }]}>
                          {option.label}: {value === null ? 'Any' : `${value}+`}
                        </RNText>
                        <View style={styles.chipRow}>
                          {[1, 2, 3, 4, 5].map((score) => (
                            <Chip
                              key={score}
                              label={String(score)}
                              selected={value === score}
                              onPress={() => filters.setTraitThreshold(option.key, value === score ? null : score)}
                            />
                          ))}
                        </View>
                      </View>
                    );
                  })}
                </View>
              </FilterSection>
            </ScrollView>

            <View style={[styles.sheetFooter, { borderTopColor: theme.colors.border }]}>
              <View style={{ flex: 1 }}>
                <AppButton label="Reset" variant="secondary" onPress={filters.reset} />
              </View>
              <View style={{ flex: 2 }}>
                <AppButton
                  label={`Show results (${results.length})`}
                  onPress={() => setFiltersOpen(false)}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ gap: spacing.space2 }}>
      <RNText style={[typography.heading4, { color: theme.colors.textPrimary, fontSize: 15, lineHeight: 22 }]}>
        {title}
      </RNText>
      {children}
    </View>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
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
        {label}
      </RNText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: dimensions.screenPadding,
    paddingTop: spacing.space8,
    borderBottomWidth: 1,
    gap: spacing.space3,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.space2,
    borderRadius: radius.radiusFull,
    borderWidth: 1,
    paddingHorizontal: spacing.space4,
    minHeight: 44,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.space3,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.space2,
    borderRadius: radius.radiusFull,
    borderWidth: 1,
    paddingHorizontal: spacing.space4,
    paddingVertical: spacing.space2,
  },
  gridContent: {
    padding: dimensions.screenPadding,
    gap: spacing.space3,
  },
  gridColumn: {
    justifyContent: 'space-between',
  },
  sheetOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: radius.radiusXL,
    borderTopRightRadius: radius.radiusXL,
    maxHeight: '85%',
    paddingBottom: spacing.space6,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.space4,
    paddingBottom: 0,
  },
  sheetFooter: {
    flexDirection: 'row',
    gap: spacing.space3,
    borderTopWidth: 1,
    padding: spacing.space4,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.space2,
  },
  chip: {
    borderRadius: radius.radiusFull,
    borderWidth: 1,
    paddingHorizontal: spacing.space3,
    paddingVertical: spacing.space2,
    minHeight: 36,
    justifyContent: 'center',
  },
});
