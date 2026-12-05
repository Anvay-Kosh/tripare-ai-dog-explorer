import { useTheme } from '@/theme/ThemeProvider';
import { elevation, type ElevationLevel } from '@/theme/elevation';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { PressableScale } from './PressableScale';

export interface SurfaceProps extends Omit<ViewProps, 'style'> {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padding?: number;
  elevationLevel?: ElevationLevel;
  borderRadius?: number;
  tone?: 'default' | 'secondary' | 'primarySoft' | 'accentSoft';
}

export function Surface({
  children,
  style,
  padding = spacing.space4,
  elevationLevel = 'none',
  borderRadius = radius.radiusMD,
  tone = 'default',
  ...viewProps
}: SurfaceProps) {
  const theme = useTheme();
  const backgroundColor =
    tone === 'secondary'
      ? theme.colors.surfaceSecondary
      : tone === 'primarySoft'
        ? theme.colors.primarySoft
        : tone === 'accentSoft'
          ? theme.colors.accentSoft
          : theme.colors.surface;

  return (
    <View
      {...viewProps}
      style={[
        {
          backgroundColor,
          borderRadius,
          borderCurve: 'continuous',
          borderWidth: 1,
          borderColor: theme.colors.border,
          padding,
        },
        elevation[elevationLevel],
        style,
      ]}
    >
      {children}
    </View>
  );
}

export interface CardProps extends SurfaceProps {
  onPress?: () => void;
  accessibilityLabel?: string;
}

export function Card({
  children,
  onPress,
  accessibilityLabel,
  elevationLevel = 'subtle',
  borderRadius = radius.radiusLG,
  ...rest
}: CardProps) {
  if (!onPress) {
    return (
      <Surface elevationLevel={elevationLevel} borderRadius={borderRadius} {...rest}>
        {children}
      </Surface>
    );
  }
  return (
    <PressableScale
      onPress={onPress}
      radius={borderRadius}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Surface elevationLevel={elevationLevel} borderRadius={borderRadius} {...rest}>
        {children}
      </Surface>
    </PressableScale>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  const theme = useTheme();
  return <View style={[styles.divider, { backgroundColor: theme.colors.divider }, style]} />;
}

export function Spacer({ size = spacing.space4 }: { size?: number }) {
  return <View style={{ height: size, width: size }} />;
}

const styles = StyleSheet.create({
  divider: {
    height: 1,
    alignSelf: 'stretch',
  },
});
