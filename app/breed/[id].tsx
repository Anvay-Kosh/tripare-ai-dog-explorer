import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text as RNText,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Heart, X } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { typography, spacing, radius, dimensions } from '@/theme';
import { AppText, Badge, Divider, EmptyState, LoadingIndicator, Surface } from '@/components/ui/primitives';
import { useDatabase } from '@/providers/AppProviders';
import type { Breed, BreedGroup, BreedImage } from '@/domain/entities/types';

type DetailTab = 'overview' | 'traits' | 'gallery';

const TABS: Array<{ key: DetailTab; label: string }> = [
  { key: 'overview', label: 'Overview' },
  { key: 'traits', label: 'Traits' },
  { key: 'gallery', label: 'Gallery' },
];

function traitInterpretation(score: number | null): string {
  if (score === null) return 'Not available';
  switch (score) {
    case 1: return 'Very low';
    case 2: return 'Low';
    case 3: return 'Moderate';
    case 4: return 'High';
    case 5: return 'Very high';
    default: return `${score} of 5`;
  }
}

function formatRange(min: number | null, max: number | null, unit: string): string {
  if (min === null && max === null) return 'Not available';
  if (min !== null && max !== null && min !== max) return `${min}–${max} ${unit}`;
  return `${min ?? max} ${unit}`;
}

export default function BreedDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const breedId = typeof params.id === 'string' ? params.id : '';
  const { repository, ready } = useDatabase();

  const [breed, setBreed] = useState<Breed | null>(null);
  const [groups, setGroups] = useState<BreedGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [viewerImage, setViewerImage] = useState<BreedImage | null>(null);

  useEffect(() => {
    if (!ready || !repository || !breedId) return;
    (async () => {
      try {
        const [b, gs, fav] = await Promise.all([
          repository.getBreedById(breedId),
          repository.getGroups(),
          repository.isFavorite(breedId),
        ]);
        setBreed(b);
        setGroups(gs);
        setIsFavorite(fav);
        if (b) {
          void repository.addRecentlyViewed(breedId);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [ready, repository, breedId]);

  const groupName = useMemo(
    () => groups.find((g) => g.id === breed?.groupId)?.name ?? null,
    [groups, breed],
  );

  const handleToggleFavorite = useCallback(async () => {
    if (!repository || !breed) return;
    if (isFavorite) {
      await repository.removeFavorite(breed.id);
      setIsFavorite(false);
    } else {
      await repository.addFavorite(breed.id);
      setIsFavorite(true);
    }
  }, [repository, breed, isFavorite]);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <LoadingIndicator label="Loading breed" />
      </View>
    );
  }

  if (!breed) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background, paddingTop: spacing.space12 }]}>
        <EmptyState
          title="Breed not found"
          message="This breed is no longer in the saved library."
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      </View>
    );
  }

  const heroImage = breed.images.find((img) => img.medium || img.thumb) ?? breed.images[0];
  const m = breed.measurements;
  const t = breed.traits;

  const traitRows: Array<{ label: string; value: number | null }> = [
    { label: 'Energy', value: t.energy },
    { label: 'Trainability', value: t.trainability },
    { label: 'Barking tendency', value: t.barking },
    { label: 'Drooling', value: t.drooling },
    { label: 'Grooming', value: t.grooming },
    { label: 'Shedding', value: t.shedding },
    { label: 'Apartment suitability', value: t.apartmentFriendly },
  ];
  const socialRows: Array<{ label: string; value: number | null }> = [
    { label: 'Good with children', value: t.goodWithChildren },
    { label: 'Good with dogs', value: t.goodWithDogs },
    { label: 'Good with strangers', value: t.goodWithStrangers },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.space10 }}>
        <View style={{ backgroundColor: theme.colors.surfaceSecondary }}>
          {heroImage ? (
            <Image
              source={{ uri: heroImage.medium ?? heroImage.thumb ?? heroImage.url }}
              style={{ width: '100%', height: dimensions.featureImageHeight }}
              resizeMode="cover"
            />
          ) : (
            <View style={{ height: dimensions.featureImageHeight, alignItems: 'center', justifyContent: 'center' }}>
              <AppText variant="caption" color={(c) => c.colors.textMuted}>No photo available</AppText>
            </View>
          )}
        </View>

        <View style={[styles.topBar, { backgroundColor: theme.colors.overlay === '' ? 'transparent' : 'transparent' }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            style={[styles.circleButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
          >
            <ArrowLeft size={20} color={theme.colors.textPrimary} strokeWidth={2} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            accessibilityState={{ selected: isFavorite }}
            onPress={handleToggleFavorite}
            style={[styles.circleButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
          >
            <Heart
              size={20}
              color={isFavorite ? theme.colors.accent : theme.colors.textPrimary}
              fill={isFavorite ? theme.colors.accent : 'transparent'}
              strokeWidth={2}
            />
          </Pressable>
        </View>

        <View style={{ padding: dimensions.screenPadding, gap: spacing.space2 }}>
          <RNText style={[typography.heading1, { color: theme.colors.textPrimary }]}>{breed.name}</RNText>
          {groupName ? <Badge label={groupName} tone="primary" /> : null}
        </View>

        <View style={styles.tabRow}>
          {TABS.map((tab) => {
            const selected = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                accessibilityRole="tab"
                accessibilityLabel={`${tab.label} tab`}
                accessibilityState={{ selected }}
                onPress={() => setActiveTab(tab.key)}
                style={[styles.tab, { borderBottomColor: selected ? theme.colors.primary : 'transparent' }]}
              >
                <RNText
                  style={[
                    typography.button,
                    { color: selected ? theme.colors.primary : theme.colors.textSecondary },
                  ]}
                >
                  {tab.label}
                </RNText>
              </Pressable>
            );
          })}
        </View>

        <View style={{ padding: dimensions.screenPadding, gap: spacing.space5 }}>
          {activeTab === 'overview' ? (
            <OverviewTab breed={breed} />
          ) : activeTab === 'traits' ? (
            <>
              <Section title="Lifestyle">
                {traitRows.map((row) => (
                  <TraitScale key={row.label} label={row.label} value={row.value} />
                ))}
              </Section>
              <Section title="Social">
                {socialRows.map((row) => (
                  <TraitScale key={row.label} label={row.label} value={row.value} />
                ))}
              </Section>
              <Section title="Exercise">
                <AppText variant="body" color={(c) => c.colors.textPrimary}>
                  {t.exerciseMinutes === null
                    ? 'Exercise needs not available'
                    : `Around ${t.exerciseMinutes} minutes per day`}
                </AppText>
              </Section>
              {t.temperament.length > 0 ? (
                <Section title="Temperament">
                  <View style={styles.chipWrap}>
                    {t.temperament.map((tag) => (
                      <View
                        key={tag}
                        style={[styles.temperamentChip, { backgroundColor: theme.colors.primarySoft }]}
                      >
                        <RNText style={[typography.caption, { color: theme.colors.primary }]}>{tag}</RNText>
                      </View>
                    ))}
                  </View>
                </Section>
              ) : null}
            </>
          ) : (
            <GalleryTab breed={breed} onOpen={setViewerImage} />
          )}
        </View>
      </ScrollView>

      {viewerImage ? (
        <Modal
          transparent
          animationType="fade"
          visible
          onRequestClose={() => setViewerImage(null)}
        >
          <View style={[styles.viewerOverlay, { backgroundColor: '#000000ee' }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close image viewer"
              onPress={() => setViewerImage(null)}
              style={{ position: 'absolute', top: 60, right: 24, zIndex: 2 }}
            >
              <X size={28} color="#FFFFFF" strokeWidth={2} />
            </Pressable>
            <Image
              source={{ uri: viewerImage.large ?? viewerImage.medium ?? viewerImage.url }}
              style={{ width: '100%', height: '70%' }}
              resizeMode="contain"
            />
            <View style={{ paddingHorizontal: spacing.space5, gap: spacing.space1 }}>
              <AppText variant="caption" style={{ color: '#FFFFFF' }}>
                {viewerImage.attribution.author ?? 'Author not available'}
              </AppText>
              <AppText variant="caption" style={{ color: '#CCCCCC' }}>
                {viewerImage.attribution.license ?? 'License not available'}
                {viewerImage.attribution.source ? ` · ${viewerImage.attribution.source}` : ''}
              </AppText>
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

function OverviewTab({ breed }: { breed: Breed }) {
  const theme = useTheme();
  const m = breed.measurements;

  const atAGlance: Array<[string, string]> = [
    ['Life expectancy', formatRange(m.lifeMin, m.lifeMax, 'years')],
    ['Male weight', formatRange(m.maleWeightMin, m.maleWeightMax, 'kg')],
    ['Female weight', formatRange(m.femaleWeightMin, m.femaleWeightMax, 'kg')],
    ['Male height', formatRange(m.maleHeightMin, m.maleHeightMax, 'cm')],
    ['Female height', formatRange(m.femaleHeightMin, m.femaleHeightMax, 'cm')],
    [
      'Hypoallergenic',
      breed.hypoallergenic === null ? 'Not available' : breed.hypoallergenic ? 'Yes' : 'No',
    ],
  ];

  const origin: Array<[string, string]> = [
    ['Country', breed.origin.country ?? 'Not available'],
    ['Region', breed.origin.region ?? 'Not available'],
    ['Era', breed.origin.era ?? 'Not available'],
  ];

  const appearance: Array<[string, string]> = [
    ['Coat type', breed.coat.type ?? 'Not available'],
    ['Coat length', breed.coat.length ?? 'Not available'],
  ];

  return (
    <View style={{ gap: spacing.space5 }}>
      <Section title="About this breed">
        <AppText variant="body" color={(c) => c.colors.textPrimary}>
          {breed.description ?? 'No description available for this breed.'}
        </AppText>
      </Section>

      <Section title="At a glance">
        {atAGlance.map(([label, value]) => (
          <GlanceRow key={label} label={label} value={value} />
        ))}
      </Section>

      <Section title="Origin">
        {origin.map(([label, value]) => (
          <GlanceRow key={label} label={label} value={value} />
        ))}
      </Section>

      <Section title="Appearance">
        {appearance.map(([label, value]) => (
          <GlanceRow key={label} label={label} value={value} />
        ))}
        {breed.coat.colors.length > 0 ? (
          <View style={{ marginTop: spacing.space2 }}>
            <AppText variant="bodySmall" color={(c) => c.colors.textSecondary}>
              Coat colors: {breed.coat.colors.join(', ')}
            </AppText>
          </View>
        ) : null}
      </Section>

      {breed.otherNames.length > 0 ? (
        <Section title="Other names">
          <AppText variant="body" color={(c) => c.colors.textPrimary}>
            {breed.otherNames.join(', ')}
          </AppText>
        </Section>
      ) : null}

      {breed.recognizedBy.length > 0 ? (
        <Section title="Recognition">
          <AppText variant="body" color={(c) => c.colors.textPrimary}>
            {breed.recognizedBy.join(', ')}
          </AppText>
        </Section>
      ) : null}
    </View>
  );
}

function GalleryTab({ breed, onOpen }: { breed: Breed; onOpen: (image: BreedImage) => void }) {
  const theme = useTheme();
  if (breed.images.length === 0) {
    return (
      <EmptyState
        title="No photos yet"
        message="Photos for this breed are not available in the saved library."
      />
    );
  }
  return (
    <View style={styles.galleryGrid}>
      {breed.images.map((img, index) => (
        <Pressable
          key={img.id}
          accessibilityRole="button"
          accessibilityLabel={`Open photo ${index + 1} of ${breed.images.length}`}
          onPress={() => onOpen(img)}
          style={[styles.galleryItem, { backgroundColor: theme.colors.surfaceSecondary }]}
        >
          <Image
            source={{ uri: img.thumb ?? img.medium ?? img.url }}
            style={{ width: '100%', height: 120 }}
            resizeMode="cover"
          />
        </Pressable>
      ))}
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ gap: spacing.space2 }}>
      <RNText style={[typography.heading4, { color: theme.colors.textPrimary }]}>{title}</RNText>
      <Surface padding={spacing.space4} style={{ gap: spacing.space2 }}>{children}</Surface>
    </View>
  );
}

function GlanceRow({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.space3 }}>
      <AppText variant="bodySmall" color={(c) => c.colors.textSecondary}>{label}</AppText>
      <AppText variant="bodySmall" style={{ flex: 1, textAlign: 'right', color: theme.colors.textPrimary }}>
        {value}
      </AppText>
    </View>
  );
}

function TraitScale({ label, value }: { label: string; value: number | null }) {
  const theme = useTheme();
  return (
    <View style={{ gap: spacing.space1 }} accessibilityLabel={`${label}: ${traitInterpretation(value)}`}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <AppText variant="bodySmall" color={(c) => c.colors.textPrimary}>{label}</AppText>
        <AppText variant="caption" color={(c) => c.colors.textSecondary}>{traitInterpretation(value)}</AppText>
      </View>
      <View style={[styles.scaleTrack, { backgroundColor: theme.colors.surfaceSecondary }]}>
        <View
          style={[
            styles.scaleFill,
            {
              backgroundColor: value === null ? theme.colors.border : theme.colors.primary,
              width: value === null ? '0%' : `${(value / 5) * 100}%`,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions.screenPadding,
    marginTop: -spacing.space8,
  },
  circleButton: {
    width: 44,
    height: 44,
    borderRadius: radius.radiusFull,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.space4,
  },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: dimensions.screenPadding,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.space3,
    borderBottomWidth: 2,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.space2,
  },
  temperamentChip: {
    borderRadius: radius.radiusFull,
    paddingHorizontal: spacing.space3,
    paddingVertical: spacing.space1,
  },
  galleryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.space2,
  },
  galleryItem: {
    width: '31%',
    borderRadius: radius.radiusSM,
    overflow: 'hidden',
  },
  viewerOverlay: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.space4,
  },
  scaleTrack: {
    height: 8,
    borderRadius: radius.radiusFull,
    overflow: 'hidden',
  },
  scaleFill: {
    height: '100%',
    borderRadius: radius.radiusFull,
  },
});
