import { Badge } from '@/components/ui/Button';
import { PressableScale } from '@/components/ui/PressableScale';
import { AppText } from '@/components/ui/Text';
import type { BreedCardModel } from '@/domain/entities/types';
import { useTheme } from '@/theme/ThemeProvider';
import { dimensions } from '@/theme/dimensions';
import { elevation } from '@/theme/elevation';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { memo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { BreedFavoriteButton } from './BreedFavoriteButton';
import { BreedImage } from './BreedImage';

const SIZE_LABELS: Record<BreedCardModel['sizeLabel'], string> = {
  small: 'Small',
  medium: 'Medium',
  large: 'Large',
  giant: 'Giant',
  unknown: 'Size unknown',
};

export interface BreedCardProps {
  breed: BreedCardModel;
  groupName: string | null;
  isFavorite: boolean;
  onToggleFavorite: (breedId: string) => void;
  onPress: (breedId: string) => void;
  style?: StyleProp<ViewStyle>;
}

export const BreedGridCard = memo(function BreedGridCard({
  breed,
  groupName,
  isFavorite,
  onToggleFavorite,
  onPress,
  style,
}: BreedCardProps) {
  const theme = useTheme();
  const metadata = [groupName, SIZE_LABELS[breed.sizeLabel]].filter(Boolean).join(' · ');

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`Open ${breed.name} details`}
      onPress={() => onPress(breed.id)}
      radius={radius.radiusLG}
      style={[
        styles.gridCard,
        elevation.subtle,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
        style,
      ]}
    >
      <View style={[styles.gridImageWrap, { backgroundColor: theme.colors.surfaceSecondary }]}>
        <BreedImage
          uri={breed.thumbUrl}
          localUri={breed.localThumbPath}
          cacheVariant="thumb"
          style={styles.gridImage}
          accessibilityLabel={`${breed.name} photo`}
        />
        <View style={styles.favoriteOverlay}>
          <BreedFavoriteButton
            breedName={breed.name}
            isFavorite={isFavorite}
            onToggle={() => onToggleFavorite(breed.id)}
          />
        </View>
      </View>

      <View style={styles.gridBody}>
        <AppText variant="heading4" numberOfLines={1} style={styles.cardTitle}>
          {breed.name}
        </AppText>
        <AppText variant="caption" numberOfLines={1} color={(t) => t.colors.textSecondary}>
          {metadata}
        </AppText>
      </View>
    </PressableScale>
  );
});

export const BreedListItem = memo(function BreedListItem({
  breed,
  groupName,
  isFavorite,
  onToggleFavorite,
  onPress,
  style,
}: BreedCardProps) {
  const theme = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`Open ${breed.name} details`}
      onPress={() => onPress(breed.id)}
      radius={radius.radiusLG}
      style={[
        styles.listCard,
        elevation.subtle,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
        style,
      ]}
    >
      <BreedImage
        uri={breed.thumbUrl}
        localUri={breed.localThumbPath}
        cacheVariant="thumb"
        style={styles.listThumb}
        accessibilityLabel={`${breed.name} photo`}
      />
      <View style={styles.listBody}>
        <AppText variant="heading4" numberOfLines={1} style={styles.cardTitle}>
          {breed.name}
        </AppText>
        <AppText variant="caption" numberOfLines={1} color={(t) => t.colors.textSecondary}>
          {[groupName ?? 'Unclassified', SIZE_LABELS[breed.sizeLabel]].join(' · ')}
        </AppText>
        {breed.hypoallergenic ? (
          <View style={styles.listBadgeRow}>
            <Badge label="Hypoallergenic" tone="primary" />
          </View>
        ) : null}
      </View>
      <BreedFavoriteButton
        breedName={breed.name}
        isFavorite={isFavorite}
        onToggle={() => onToggleFavorite(breed.id)}
        variant="surface"
      />
    </PressableScale>
  );
});

export const BreedHorizontalCard = memo(function BreedHorizontalCard(props: BreedCardProps) {
  return <BreedGridCard {...props} style={[styles.horizontalCard, props.style]} />;
});

export const BreedCard = BreedGridCard;

export function BreedGroupHeader({ title, count }: { title: string; count: number }) {
  return (
    <View style={styles.groupHeader} accessibilityRole="header">
      <AppText variant="heading4" accessibilityRole="header">
        {title}
      </AppText>
      <AppText
        variant="caption"
        color={(t) => t.colors.textSecondary}
        accessibilityLabel={`${count} ${count === 1 ? 'breed' : 'breeds'}`}
      >
        {count} {count === 1 ? 'breed' : 'breeds'}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  gridCard: {
    flex: 1,
    borderWidth: 1,
    overflow: 'hidden',
  },
  gridImageWrap: {
    position: 'relative',
    width: '100%',
    height: dimensions.gridCardImageHeight,
  },
  gridImage: {
    width: '100%',
    height: dimensions.gridCardImageHeight,
  },
  favoriteOverlay: {
    position: 'absolute',
    top: spacing.space2,
    right: spacing.space2,
  },
  gridBody: {
    padding: spacing.space3,
    gap: spacing.space1,
  },
  cardTitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.space3,
    borderWidth: 1,
    gap: spacing.space3,
  },
  listThumb: {
    width: 72,
    height: 72,
    borderRadius: radius.radiusMD,
  },
  listBody: {
    flex: 1,
    gap: spacing.space1,
  },
  listBadgeRow: {
    marginTop: 2,
  },
  horizontalCard: {
    width: 172,
    flex: 0,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.space2,
  },
});
