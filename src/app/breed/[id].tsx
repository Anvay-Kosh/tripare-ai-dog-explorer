import React, { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { radius } from '@/theme/radius';
import { dimensions } from '@/theme/dimensions';
import { AppIcon } from '@/theme/icons';
import {
  AppText,
  Badge,
  Divider,
  EmptyState,
  IconButton,
  LoadingIndicator,
  PressableScale,
  Surface,
} from '@/components/ui';
import { SafeAreaScreen } from '@/components/layout/ScreenContainer';
import {
  useBreedDetailQuery,
  useFavoriteIdsQuery,
  useGroupSummariesQuery,
  useRefreshBreedDetailMutation,
  useToggleFavoriteMutation,
} from '@/features/breeds/hooks/useBreedQueries';
import { BreedImage } from '@/features/breeds/components/BreedImage';
import { BreedFavoriteButton } from '@/features/breeds/components/BreedFavoriteButton';
import { BreedMeasurements, BreedOrigin } from '@/features/breeds/components/BreedInfoBlocks';
import {
  ExerciseDurationIndicator,
  TraitScale,
} from '@/features/breeds/components/BreedTraitIndicator';
import { GalleryGrid } from '@/features/gallery/components/GalleryGrid';
import { formatMeasurementRange } from '@/domain/services/breedClassification';
import type { Breed } from '@/domain/entities/types';

type DetailTab = 'overview' | 'traits' | 'gallery';

const TABS: { key: DetailTab; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'traits', label: 'Traits' },
  { key: 'gallery', label: 'Gallery' },
];

export default function BreedDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id: string }>();
  const breedId = typeof params.id === 'string' ? params.id : '';

  const { data: breed, isLoading } = useBreedDetailQuery(breedId);
  const { data: groups = [] } = useGroupSummariesQuery();
  const { data: favoriteIds = [] } = useFavoriteIdsQuery();
  const toggleFav = useToggleFavoriteMutation();
  const refreshDetail = useRefreshBreedDetailMutation(breedId);

  const [activeTab, setActiveTab] = useState<DetailTab>('overview');

  const isFavorite = favoriteIds.includes(breedId);
  const groupName = useMemo(
    () => groups.find((g) => g.id === breed?.groupId)?.name ?? null,
    [groups, breed?.groupId],
  );

  if (isLoading) {
    return (
      <SafeAreaScreen>
        <LoadingIndicator label="Loading breed profile" />
      </SafeAreaScreen>
    );
  }

  if (!breed) {
    return (
      <SafeAreaScreen>
        <View style={styles.notFoundHeader}>
          <IconButton icon="back" accessibilityLabel="Go back" onPress={() => router.back()} />
        </View>
        <EmptyState
          icon="alert"
          title="Breed not found"
          message="This breed is unavailable in your saved library."
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      </SafeAreaScreen>
    );
  }

  const heroImage = breed.images[0] ?? null;
  const heroUri = heroImage ? (heroImage.medium ?? heroImage.thumb ?? heroImage.url) : null;

  const handleShare = () => {
    void Share.share({
      title: breed.name,
      message: `${breed.name}${groupName ? ` (${groupName})` : ''} — explored on Tripare Dog Breed Explorer`,
    }).catch(() => {});
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        contentContainerStyle={{
          paddingBottom: Math.max(insets.bottom, spacing.space6) + spacing.space6,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshDetail.isPending}
            onRefresh={() => refreshDetail.mutate()}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.heroWrap, { backgroundColor: theme.colors.surfaceSecondary }]}>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={
              breed.images.length > 0
                ? `Open ${breed.name} full gallery`
                : `${breed.name} hero photo`
            }
            disabled={breed.images.length === 0}
            onPress={() => router.push(`/gallery/${breed.id}?index=0`)}
            scaleTo={0.99}
          >
            <BreedImage
              uri={heroUri}
              cacheVariant="medium"
              cacheOnLoad
              style={styles.heroImage}
              accessibilityLabel={`${breed.name} hero photograph`}
            />
          </PressableScale>

          <View style={[styles.heroOverlayBar, { top: Math.max(insets.top, spacing.space4) }]}>
            <IconButton icon="back" accessibilityLabel="Go back" onPress={() => router.back()} />
            <View style={styles.heroActionsRight}>
              <IconButton
                icon="share"
                accessibilityLabel={`Share ${breed.name}`}
                onPress={handleShare}
              />
              <BreedFavoriteButton
                breedName={breed.name}
                isFavorite={isFavorite}
                onToggle={() => toggleFav.mutate({ breedId: breed.id, isFavorite })}
                variant="surface"
              />
            </View>
          </View>

          {breed.images.length > 0 ? (
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={`Open gallery with ${breed.images.length} photos`}
              onPress={() => router.push(`/gallery/${breed.id}?index=0`)}
              radius={radius.radiusFull}
              style={[styles.photoCountBadge, { backgroundColor: 'rgba(20, 26, 23, 0.72)' }]}
            >
              <AppIcon name="camera" size={14} color="#FFFFFF" />
              <AppText variant="caption" style={styles.whiteText}>
                {breed.images.length} {breed.images.length === 1 ? 'photo' : 'photos'}
              </AppText>
            </PressableScale>
          ) : null}
        </View>

        <View style={styles.summaryBlock}>
          <View style={styles.badgesRow}>
            {groupName ? <Badge label={groupName} tone="primary" /> : null}
            {breed.hypoallergenic === true ? <Badge label="Hypoallergenic" tone="success" /> : null}
          </View>
          <AppText variant="heading1" accessibilityRole="header">
            {breed.name}
          </AppText>
          <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
            {[
              formatMeasurementRange(breed.measurements.lifeMin, breed.measurements.lifeMax, 'yrs'),
              breed.origin.country ?? null,
              breed.coat.length ? `${breed.coat.length} coat` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </AppText>
        </View>

        <View
          accessibilityRole="tablist"
          style={[
            styles.tabRow,
            {
              borderBottomColor: theme.colors.divider,
              borderTopColor: theme.colors.divider,
            },
          ]}
        >
          {TABS.map((tab) => {
            const selected = activeTab === tab.key;
            return (
              <PressableScale
                key={tab.key}
                accessibilityRole="tab"
                accessibilityLabel={`${tab.label} tab`}
                accessibilityState={{ selected }}
                onPress={() => setActiveTab(tab.key)}
                scaleTo={0.96}
                style={[
                  styles.tabButton,
                  {
                    borderBottomColor: selected ? theme.colors.primary : 'transparent',
                  },
                ]}
              >
                <AppText
                  variant="button"
                  style={{
                    color: selected ? theme.colors.primary : theme.colors.textSecondary,
                  }}
                >
                  {tab.key === 'gallery' ? `${tab.label} (${breed.images.length})` : tab.label}
                </AppText>
              </PressableScale>
            );
          })}
        </View>

        <View style={styles.tabContent}>
          {activeTab === 'overview' ? (
            <OverviewTab breed={breed} groupName={groupName} />
          ) : activeTab === 'traits' ? (
            <TraitsTab breed={breed} />
          ) : (
            <GalleryGrid
              images={breed.images}
              breedName={breed.name}
              onSelectIndex={(index) => router.push(`/gallery/${breed.id}?index=${index}`)}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function OverviewTab({ breed, groupName }: { breed: Breed; groupName: string | null }) {
  const theme = useTheme();
  const openSource = (url: string) => {
    if (!url.startsWith('http://') && !url.startsWith('https://')) return;
    void WebBrowser.openBrowserAsync(url).catch(() => {});
  };

  return (
    <View style={styles.tabStack}>
      <DetailSection title="About this breed">
        <AppText variant="body" color={(t) => t.colors.textPrimary}>
          {breed.description ?? 'Description not available for this breed.'}
        </AppText>
      </DetailSection>

      <DetailSection title="At a glance">
        <BreedMeasurements breed={breed} groupName={groupName} />
      </DetailSection>

      <DetailSection title="Origin">
        <BreedOrigin breed={breed} />
      </DetailSection>

      <DetailSection title="Appearance">
        <View style={styles.kvRow}>
          <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
            Coat type
          </AppText>
          <AppText variant="bodySmall">{breed.coat.type ?? 'Not available'}</AppText>
        </View>
        <View style={styles.kvRow}>
          <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
            Coat length
          </AppText>
          <AppText variant="bodySmall">{breed.coat.length ?? 'Not available'}</AppText>
        </View>
        <Divider />
        <View style={styles.colorsWrap}>
          <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
            Coat colors
          </AppText>
          {breed.coat.colors.length > 0 ? (
            <View style={styles.chipsWrap}>
              {breed.coat.colors.map((color) => (
                <Badge key={color} label={color} tone="neutral" />
              ))}
            </View>
          ) : (
            <AppText variant="bodySmall" color={(t) => t.colors.textMuted}>
              Not available
            </AppText>
          )}
        </View>
      </DetailSection>

      <DetailSection title="Other names">
        {breed.otherNames.length > 0 ? (
          <View style={styles.chipsWrap}>
            {breed.otherNames.map((alt) => (
              <Badge key={alt} label={alt} tone="neutral" />
            ))}
          </View>
        ) : (
          <AppText variant="bodySmall" color={(t) => t.colors.textMuted}>
            No alternate names recorded.
          </AppText>
        )}
      </DetailSection>

      <DetailSection title="Recognition">
        {breed.recognizedBy.length > 0 ? (
          <View style={styles.chipsWrap}>
            {breed.recognizedBy.map((club) => (
              <Badge key={club} label={club} tone="primary" />
            ))}
          </View>
        ) : (
          <AppText variant="bodySmall" color={(t) => t.colors.textMuted}>
            Kennel club recognition unavailable.
          </AppText>
        )}
      </DetailSection>

      {breed.sources.length > 0 ? (
        <DetailSection title="Reference sources">
          <View style={styles.sourcesList}>
            {breed.sources.map((src, idx) => (
              <PressableScale
                key={`${src.url}-${idx}`}
                accessibilityRole="link"
                accessibilityLabel={src.title || src.url}
                onPress={() => openSource(src.url)}
                radius={radius.radiusSM}
                style={[styles.sourceRow, { borderColor: theme.colors.divider }]}
              >
                <AppText variant="bodySmall" color={(t) => t.colors.primary} style={styles.flex1}>
                  {src.title || src.url}
                </AppText>
                <AppIcon name="externalLink" size={16} color={theme.colors.primary} />
              </PressableScale>
            ))}
          </View>
        </DetailSection>
      ) : null}
    </View>
  );
}

function TraitsTab({ breed }: { breed: Breed }) {
  const t = breed.traits;
  const lifestyleRows: { label: string; value: number | null }[] = [
    { label: 'Energy level', value: t.energy },
    { label: 'Trainability', value: t.trainability },
    { label: 'Barking tendency', value: t.barking },
    { label: 'Drooling tendency', value: t.drooling },
    { label: 'Grooming requirements', value: t.grooming },
    { label: 'Shedding level', value: t.shedding },
    { label: 'Apartment suitability', value: t.apartmentFriendly },
  ];
  const socialRows: { label: string; value: number | null }[] = [
    { label: 'Good with children', value: t.goodWithChildren },
    { label: 'Good with dogs', value: t.goodWithDogs },
    { label: 'Good with strangers', value: t.goodWithStrangers },
  ];

  return (
    <View style={styles.tabStack}>
      <DetailSection title="Lifestyle">
        <View style={styles.traitsList}>
          {lifestyleRows.map((row) => (
            <TraitScale key={row.label} label={row.label} value={row.value} />
          ))}
        </View>
      </DetailSection>

      <DetailSection title="Social compatibility">
        <View style={styles.traitsList}>
          {socialRows.map((row) => (
            <TraitScale key={row.label} label={row.label} value={row.value} />
          ))}
        </View>
      </DetailSection>

      <DetailSection title="Exercise">
        <ExerciseDurationIndicator minutes={t.exerciseMinutes} />
      </DetailSection>

      <DetailSection title="Temperament">
        {t.temperament.length > 0 ? (
          <View style={styles.chipsWrap}>
            {t.temperament.map((tag) => (
              <Badge key={tag} label={tag} tone="primary" />
            ))}
          </View>
        ) : (
          <AppText variant="bodySmall" color={(t) => t.colors.textMuted}>
            Temperament tags unavailable.
          </AppText>
        )}
      </DetailSection>
    </View>
  );
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.sectionWrap}>
      <AppText variant="heading4" accessibilityRole="header">
        {title}
      </AppText>
      <Surface padding={spacing.space4} style={styles.sectionCard}>
        {children}
      </Surface>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex1: {
    flex: 1,
  },
  notFoundHeader: {
    paddingHorizontal: dimensions.screenPadding,
    paddingTop: spacing.space3,
  },
  heroWrap: {
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: 300,
  },
  heroOverlayBar: {
    position: 'absolute',
    left: dimensions.screenPadding,
    right: dimensions.screenPadding,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroActionsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.space2,
  },
  photoCountBadge: {
    position: 'absolute',
    right: dimensions.screenPadding,
    bottom: spacing.space3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.space3,
    paddingVertical: 6,
  },
  whiteText: {
    color: '#FFFFFF',
  },
  summaryBlock: {
    paddingHorizontal: dimensions.screenPadding,
    paddingVertical: spacing.space4,
    gap: spacing.space2,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.space2,
  },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: dimensions.screenPadding,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: dimensions.minTouchTarget,
    borderBottomWidth: 2.5,
  },
  tabContent: {
    padding: dimensions.screenPadding,
  },
  tabStack: {
    gap: spacing.space5,
  },
  sectionWrap: {
    gap: spacing.space2,
  },
  sectionCard: {
    gap: spacing.space3,
  },
  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  colorsWrap: {
    gap: spacing.space2,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.space2,
  },
  traitsList: {
    gap: spacing.space4,
  },
  sourcesList: {
    gap: spacing.space2,
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.space3,
    paddingVertical: spacing.space2,
    borderBottomWidth: 1,
  },
});
