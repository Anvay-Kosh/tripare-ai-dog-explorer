import { PressableScale } from '@/components/ui/PressableScale';
import { EmptyState } from '@/components/ui/States';
import type { BreedImage as BreedImageModel } from '@/domain/entities/types';
import { BreedImage } from '@/features/breeds/components/BreedImage';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { useTheme } from '@/theme/ThemeProvider';
import { StyleSheet, View } from 'react-native';

export function GalleryGrid({
  images,
  breedName,
  onSelectIndex,
}: {
  images: BreedImageModel[];
  breedName: string;
  onSelectIndex: (index: number) => void;
}) {
  const theme = useTheme();

  if (images.length === 0) {
    return (
      <EmptyState
        icon="camera"
        title="No photos available"
        message="Photos for this breed are not available in the saved library."
      />
    );
  }

  return (
    <View style={styles.grid}>
      {images.map((img, index) => (
        <PressableScale
          key={img.id}
          accessibilityRole="button"
          accessibilityLabel={`Open ${breedName} photo ${index + 1} of ${images.length}`}
          onPress={() => onSelectIndex(index)}
          radius={radius.radiusMD}
          style={[
            styles.item,
            {
              backgroundColor: theme.colors.surfaceSecondary,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <BreedImage
            uri={img.thumb ?? img.medium ?? img.url}
            cacheVariant="thumb"
            style={styles.thumb}
            accessibilityLabel={`${breedName} thumbnail ${index + 1}`}
          />
        </PressableScale>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.space2,
  },
  item: {
    width: '31.5%',
    aspectRatio: 1,
    borderWidth: 1,
    overflow: 'hidden',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
});
