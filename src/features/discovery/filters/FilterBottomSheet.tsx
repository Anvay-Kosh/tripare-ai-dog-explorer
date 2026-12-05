import { BottomSheet } from '@/components/ui/BottomSheet';
import { AppButton } from '@/components/ui/Button';
import { SelectionChip, TraitSlider } from '@/components/ui/Inputs';
import { AppText } from '@/components/ui/Text';
import type {
  BreedGroupSummary,
  CoatOption,
  HypoallergenicFilter,
  SizeBucket,
} from '@/domain/entities/types';
import { useRootStore } from '@/store/useRootStore';
import { spacing } from '@/theme/spacing';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

const SIZE_OPTIONS: { value: SizeBucket; label: string }[] = [
  { value: 'small', label: 'Small (<10 kg)' },
  { value: 'medium', label: 'Medium (10–25 kg)' },
  { value: 'large', label: 'Large (25–40 kg)' },
  { value: 'giant', label: 'Giant (40+ kg)' },
];

const COAT_OPTIONS: { value: CoatOption; label: string }[] = [
  { value: 'short', label: 'Short' },
  { value: 'medium', label: 'Medium' },
  { value: 'long', label: 'Long' },
  { value: 'wire', label: 'Wire' },
];

const HYPO_OPTIONS: { value: HypoallergenicFilter; label: string }[] = [
  { value: 'any', label: 'Any' },
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
];

export function FilterBottomSheet({
  visible,
  onClose,
  groups,
  resultCount,
}: {
  visible: boolean;
  onClose: () => void;
  groups: BreedGroupSummary[];
  resultCount: number;
}) {
  const groupIds = useRootStore((s) => s.groupIds);
  const sizes = useRootStore((s) => s.sizes);
  const coats = useRootStore((s) => s.coats);
  const hypoallergenic = useRootStore((s) => s.hypoallergenic);
  const traitThresholds = useRootStore((s) => s.traitThresholds);
  const activeCount = useRootStore((s) => s.activeFilterCount());

  const toggleGroup = useRootStore((s) => s.toggleGroup);
  const toggleSize = useRootStore((s) => s.toggleSize);
  const toggleCoat = useRootStore((s) => s.toggleCoat);
  const setHypoallergenic = useRootStore((s) => s.setHypoallergenic);
  const setTraitThreshold = useRootStore((s) => s.setTraitThreshold);
  const resetFilters = useRootStore((s) => s.resetFilters);

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Refine your search"
      subtitle={
        activeCount > 0
          ? `${activeCount} filter ${activeCount === 1 ? 'category' : 'categories'} active`
          : 'Combine groups, size, coat, and temperament'
      }
      footer={
        <View style={styles.footerRow}>
          <View style={styles.resetCol}>
            <AppButton
              label="Reset"
              variant="secondary"
              onPress={() => resetFilters(true)}
              disabled={activeCount === 0}
            />
          </View>
          <View style={styles.applyCol}>
            <AppButton label={`Show results (${resultCount})`} onPress={onClose} />
          </View>
        </View>
      }
    >
      <ScrollView
        contentContainerStyle={styles.scrollBody}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        <FilterSection
          title="Breed group"
          description="Select one or more kennel groups (OR within group)."
        >
          <View style={styles.chipRow}>
            {groups.map((group) => (
              <SelectionChip
                key={group.id}
                label={`${group.name} (${group.breedCount})`}
                selected={groupIds.includes(group.id)}
                onPress={() => toggleGroup(group.id)}
              />
            ))}
          </View>
        </FilterSection>

        <FilterSection
          title="Adult size"
          description="Approximate discovery band derived from combined male/female adult weight midpoint."
        >
          <View style={styles.chipRow}>
            {SIZE_OPTIONS.map((opt) => (
              <SelectionChip
                key={opt.value}
                label={opt.label}
                selected={sizes.includes(opt.value)}
                onPress={() => toggleSize(opt.value)}
              />
            ))}
          </View>
        </FilterSection>

        <FilterSection
          title="Coat"
          description="Short, Medium, Long match coat length; Wire matches wire coat texture."
        >
          <View style={styles.chipRow}>
            {COAT_OPTIONS.map((opt) => (
              <SelectionChip
                key={opt.value}
                label={opt.label}
                selected={coats.includes(opt.value)}
                onPress={() => toggleCoat(opt.value)}
              />
            ))}
          </View>
        </FilterSection>

        <FilterSection title="Hypoallergenic">
          <View style={styles.chipRow}>
            {HYPO_OPTIONS.map((opt) => (
              <SelectionChip
                key={opt.value}
                label={opt.label}
                selected={hypoallergenic === opt.value}
                onPress={() => setHypoallergenic(opt.value)}
              />
            ))}
          </View>
        </FilterSection>

        <FilterSection
          title="Minimum temperament & lifestyle"
          description="Filter breeds meeting your minimum 1–5 score thresholds."
        >
          <View style={styles.traitsStack}>
            <TraitSlider
              label="Good with children"
              value={traitThresholds.goodWithChildren}
              onChange={(v) => setTraitThreshold('goodWithChildren', v)}
            />
            <TraitSlider
              label="Good with dogs"
              value={traitThresholds.goodWithDogs}
              onChange={(v) => setTraitThreshold('goodWithDogs', v)}
            />
            <TraitSlider
              label="Good with strangers"
              value={traitThresholds.goodWithStrangers}
              onChange={(v) => setTraitThreshold('goodWithStrangers', v)}
            />
            <TraitSlider
              label="Apartment suitability"
              value={traitThresholds.apartmentFriendly}
              onChange={(v) => setTraitThreshold('apartmentFriendly', v)}
            />
            <TraitSlider
              label="Energy level"
              value={traitThresholds.energy}
              onChange={(v) => setTraitThreshold('energy', v)}
            />
          </View>
        </FilterSection>
      </ScrollView>
    </BottomSheet>
  );
}

function FilterSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionTitleWrap}>
        <AppText variant="heading4" accessibilityRole="header" style={styles.sectionTitle}>
          {title}
        </AppText>
        {description ? (
          <AppText variant="caption" color={(t) => t.colors.textSecondary}>
            {description}
          </AppText>
        ) : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  scrollBody: {
    padding: spacing.space5,
    gap: spacing.space6,
  },
  section: {
    gap: spacing.space3,
  },
  sectionTitleWrap: {
    gap: 2,
  },
  sectionTitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.space2,
  },
  traitsStack: {
    gap: spacing.space4,
  },
  footerRow: {
    flexDirection: 'row',
    gap: spacing.space3,
  },
  resetCol: {
    flex: 1,
  },
  applyCol: {
    flex: 2,
  },
});
