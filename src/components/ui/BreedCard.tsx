import React from 'react';
import { Image, Pressable, Text as RNText, View, ViewStyle } from 'react-native';
import { Heart } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { typography, radius, spacing, dimensions } from '@/theme';
import type { BreedCardModel } from '@/domain/entities/types';

interface BreedCardProps {
  breed: BreedCardModel;
  groupName: string | null;
  isFavorite: boolean;
  onToggleFavorite: (breedId: string) => void;
  onPress: (breedId: string) => void;
  width?: number | undefined;
}

const sizeLabels: Record<BreedCardModel['sizeLabel'], string> = {
  small: 'Small',
  medium: 'Medium',
  large: 'Large',
  giant: 'Giant',
  unknown: 'Size unknown',
};

export function BreedCard({ breed, groupName, isFavorite, onToggleFavorite, onPress, width }: BreedCardProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${breed.name} details`}
      onPress={() => onPress(breed.id)}
      style={({ pressed }) => [
        {
          width,
          backgroundColor: theme.colors.surface,
          borderRadius: radius.radiusLG,
          borderWidth: 1,
          borderColor: theme.colors.border,
          overflow: 'hidden',
          opacity: pressed ? 0.96 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <View style={{ backgroundColor: theme.colors.surfaceSecondary }}>
        {breed.thumbUrl ? (
          <Image
            source={{ uri: breed.thumbUrl }}
            style={{ width: '100%', height: dimensions.gridCardImageHeight }}
            resizeMode="cover"
          />
        ) : (
          <View
            style={{
              width: '100%',
              height: dimensions.gridCardImageHeight,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <RNText style={[typography.caption, { color: theme.colors.textMuted }]}>No photo</RNText>
          </View>
        )}
      </View>

      <View style={{ padding: spacing.space3, gap: spacing.space1 }}>
        <RNText
          numberOfLines={1}
          style={[typography.heading4, { color: theme.colors.textPrimary, fontSize: 16, lineHeight: 22 }]}
        >
          {breed.name}
        </RNText>
        <RNText numberOfLines={1} style={[typography.caption, { color: theme.colors.textSecondary }]}>
          {[groupName, sizeLabels[breed.sizeLabel]].filter(Boolean).join(' · ')}
        </RNText>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isFavorite ? `Remove ${breed.name} from favorites` : `Add ${breed.name} to favorites`}
        accessibilityState={{ selected: isFavorite }}
        onPress={() => onToggleFavorite(breed.id)}
        hitSlop={12}
        style={{ position: 'absolute', top: spacing.space2, right: spacing.space2, padding: spacing.space2 }}
      >
        <Heart
          size={20}
          color={isFavorite ? theme.colors.accent : theme.colors.onPrimary}
          fill={isFavorite ? theme.colors.accent : 'transparent'}
        />
      </Pressable>
    </Pressable>
  );
}
