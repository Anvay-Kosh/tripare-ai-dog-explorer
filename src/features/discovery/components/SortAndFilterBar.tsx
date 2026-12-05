import { BottomSheet } from '@/components/ui/BottomSheet';
import { SelectionChip } from '@/components/ui/Inputs';
import { PressableScale } from '@/components/ui/PressableScale';
import { AppText } from '@/components/ui/Text';
import type { BreedGroupSummary, SortOption } from '@/domain/entities/types';
import { useRootStore } from '@/store/useRootStore';
import { AppIcon } from '@/theme/icons';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { useTheme } from '@/theme/ThemeProvider';
import { ScrollView, StyleSheet, View } from 'react-native';

export function ActiveFilterSummary({ groups }: { groups: BreedGroupSummary[] }) {
  const groupIds = useRootStore((s) => s.groupIds);
  const sizes = useRootStore((s) => s.sizes);
  const coats = useRootStore((s) => s.coats);
  const hypoallergenic = useRootStore((s) => s.hypoallergenic);
  const traitThresholds = useRootStore((s) => s.traitThresholds);

  const toggleGroup = useRootStore((s) => s.toggleGroup);
  const toggleSize = useRootStore((s) => s.toggleSize);
  const toggleCoat = useRootStore((s) => s.toggleCoat);
  const setHypoallergenic = useRootStore((s) => s.setHypoallergenic);
  const setTraitThreshold = useRootStore((s) => s.setTraitThreshold);
  const resetFilters = useRootStore((s) => s.resetFilters);

  const groupMap = new Map(groups.map((g) => [g.id, g.name]));
  const pills: { key: string; label: string; onRemove: () => void }[] = [];

  for (const gid of groupIds) {
    pills.push({
      key: `g-${gid}`,
      label: groupMap.get(gid) ?? 'Group',
      onRemove: () => toggleGroup(gid),
    });
  }
  for (const s of sizes) {
    pills.push({
      key: `s-${s}`,
      label: `Size: ${s}`,
      onRemove: () => toggleSize(s),
    });
  }
  for (const c of coats) {
    pills.push({
      key: `c-${c}`,
      label: `Coat: ${c}`,
      onRemove: () => toggleCoat(c),
    });
  }
  if (hypoallergenic !== 'any') {
    pills.push({
      key: 'hypo',
      label: hypoallergenic === 'yes' ? 'Hypoallergenic' : 'Non-hypoallergenic',
      onRemove: () => setHypoallergenic('any'),
    });
  }
  if (traitThresholds.goodWithChildren !== null) {
    pills.push({
      key: 't-children',
      label: `Kids ${traitThresholds.goodWithChildren}+`,
      onRemove: () => setTraitThreshold('goodWithChildren', null),
    });
  }
  if (traitThresholds.goodWithDogs !== null) {
    pills.push({
      key: 't-dogs',
      label: `Dogs ${traitThresholds.goodWithDogs}+`,
      onRemove: () => setTraitThreshold('goodWithDogs', null),
    });
  }
  if (traitThresholds.goodWithStrangers !== null) {
    pills.push({
      key: 't-strangers',
      label: `Strangers ${traitThresholds.goodWithStrangers}+`,
      onRemove: () => setTraitThreshold('goodWithStrangers', null),
    });
  }
  if (traitThresholds.apartmentFriendly !== null) {
    pills.push({
      key: 't-apt',
      label: `Apartment ${traitThresholds.apartmentFriendly}+`,
      onRemove: () => setTraitThreshold('apartmentFriendly', null),
    });
  }
  if (traitThresholds.energy !== null) {
    pills.push({
      key: 't-energy',
      label: `Energy ${traitThresholds.energy}+`,
      onRemove: () => setTraitThreshold('energy', null),
    });
  }
  if (traitThresholds.maxShedding !== null) {
    pills.push({
      key: 't-shed',
      label: `Low shedding (≤${traitThresholds.maxShedding})`,
      onRemove: () => setTraitThreshold('maxShedding', null),
    });
  }

  if (pills.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.summaryRow}
    >
      {pills.map((pill) => (
        <SelectionChip
          key={pill.key}
          label={`${pill.label} ×`}
          accessibilityLabel={`Remove ${pill.label} filter`}
          selected
          onPress={pill.onRemove}
        />
      ))}
      <SelectionChip
        label="Clear all"
        accessibilityLabel="Clear all active filters"
        selected={false}
        onPress={() => resetFilters(true)}
      />
    </ScrollView>
  );
}

const SORT_OPTIONS: { value: SortOption; label: string; description: string }[] = [
  { value: 'name', label: 'Name (A–Z)', description: 'Alphabetical breed order' },
  { value: 'life', label: 'Longest lifespan', description: 'Highest life expectancy first' },
  { value: 'weight', label: 'Adult weight', description: 'Lightest to heaviest midpoint' },
];

export function SortSelectorSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const theme = useTheme();
  const sort = useRootStore((s) => s.sort);
  const setSort = useRootStore((s) => s.setSort);

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Sort breeds">
      <View style={styles.sortBody}>
        {SORT_OPTIONS.map((opt) => {
          const selected = sort === opt.value;
          return (
            <PressableScale
              key={opt.value}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={opt.label}
              onPress={() => {
                setSort(opt.value);
                onClose();
              }}
              radius={radius.radiusMD}
              style={[
                styles.sortRow,
                {
                  backgroundColor: selected ? theme.colors.primarySoft : theme.colors.surface,
                  borderColor: selected ? theme.colors.primary : theme.colors.border,
                },
              ]}
            >
              <View style={styles.sortText}>
                <AppText
                  variant="body"
                  color={(t) => (selected ? t.colors.primary : t.colors.textPrimary)}
                >
                  {opt.label}
                </AppText>
                <AppText variant="caption" color={(t) => t.colors.textSecondary}>
                  {opt.description}
                </AppText>
              </View>
              {selected ? <AppIcon name="check" size={20} color={theme.colors.primary} /> : null}
            </PressableScale>
          );
        })}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  summaryRow: {
    gap: spacing.space2,
    paddingVertical: spacing.space1,
  },
  sortBody: {
    padding: spacing.space5,
    gap: spacing.space3,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.space4,
    borderWidth: 1,
  },
  sortText: {
    gap: 2,
  },
});
