import { useTheme } from '@/theme/ThemeProvider';
import { favoritePulse } from '@/theme/animation';
import { AppIcon } from '@/theme/icons';
import { radius } from '@/theme/radius';
import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

interface BreedFavoriteButtonProps {
  breedName: string;
  isFavorite: boolean;
  onToggle: () => void;
  variant?: 'overlay' | 'surface';
}

export function BreedFavoriteButton({
  breedName,
  isFavorite,
  onToggle,
  variant = 'overlay',
}: BreedFavoriteButtonProps) {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) return;
    if (isFavorite) {
      scale.value = withSequence(
        withTiming(favoritePulse.scale, { duration: favoritePulse.duration }),
        withTiming(1, { duration: favoritePulse.duration }),
      );
    }
  }, [isFavorite, reduceMotion, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    void Haptics.impactAsync(
      isFavorite ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium,
    ).catch(() => {});
    onToggle();
  };

  const bg = variant === 'overlay' ? 'rgba(24, 60, 50, 0.56)' : theme.colors.surface;
  const inactiveColor = variant === 'overlay' ? '#FFFFFF' : theme.colors.textPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        isFavorite ? `Remove ${breedName} from favorites` : `Add ${breedName} to favorites`
      }
      accessibilityState={{ selected: isFavorite }}
      onPress={handlePress}
      hitSlop={8}
      style={[
        styles.button,
        {
          backgroundColor: bg,
          borderColor: variant === 'surface' ? theme.colors.border : 'transparent',
          borderWidth: variant === 'surface' ? 1 : 0,
        },
      ]}
    >
      <Animated.View style={animatedStyle}>
        <AppIcon
          name="favorites"
          size={19}
          color={isFavorite ? theme.colors.accent : inactiveColor}
          filled={isFavorite}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: radius.radiusFull,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
