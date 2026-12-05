import { cardPress, easing } from '@/theme/animation';
import { memo, useCallback, useEffect, useMemo } from 'react';
import {
  Pressable,
  StyleSheet,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface PressableScaleProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
  disabledOpacity?: number;
  radius?: number;
}

export const PressableScale = memo(function PressableScale({
  style,
  scaleTo = cardPress.pressedScale,
  disabledOpacity = 0.5,
  radius,
  disabled,
  onPressIn,
  onPressOut,
  children,
  ...rest
}: PressableScaleProps) {
  const reduceMotion = useReducedMotion();
  const pressed = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * (1 - scaleTo) }],
  }));

  const handlePressIn = useCallback(
    (event: GestureResponderEvent) => {
      pressed.value = reduceMotion
        ? 1
        : withTiming(1, { duration: cardPress.duration, easing: easing.easeOut });
      onPressIn?.(event);
    },
    [onPressIn, pressed, reduceMotion],
  );

  const handlePressOut = useCallback(
    (event: GestureResponderEvent) => {
      pressed.value = reduceMotion
        ? 0
        : withTiming(0, { duration: cardPress.duration + 30, easing: easing.easeOut });
      onPressOut?.(event);
    },
    [onPressOut, pressed, reduceMotion],
  );

  useEffect(() => {
    if (disabled) {
      pressed.value = 0;
    }
  }, [disabled, pressed]);

  const composedStyle = useMemo(() => {
    const flat = StyleSheet.flatten(style);
    const resolvedRadius = radius ?? flat?.borderRadius;
    const squircleStyle =
      typeof resolvedRadius === 'number' && resolvedRadius > 0
        ? { borderRadius: resolvedRadius, borderCurve: 'continuous' as const }
        : null;

    return [
      flat,
      squircleStyle,
      animatedStyle,
      disabled && disabledOpacity < 1 ? { opacity: disabledOpacity } : null,
    ];
  }, [style, radius, animatedStyle, disabled, disabledOpacity]);

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={composedStyle}
    >
      {children}
    </AnimatedPressable>
  );
});
