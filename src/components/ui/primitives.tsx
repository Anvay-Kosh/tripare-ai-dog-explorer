import React from 'react';
import { ActivityIndicator, Pressable, Text as RNText, TextStyle, View, ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { typography, fontFamilies, spacing, radius } from '@/theme';
import type { Theme } from '@/theme/theme.types';

interface AppTextProps {
  children: React.ReactNode;
  variant?: keyof typeof typography;
  color?: (theme: Theme) => string;
  style?: TextStyle | TextStyle[];
  numberOfLines?: number;
  accessible?: boolean;
}

export function AppText({ children, variant = 'body', color, style, numberOfLines, accessible }: AppTextProps) {
  const theme = useTheme();
  return (
    <RNText
      accessible={accessible}
      numberOfLines={numberOfLines}
      style={[
        typography[variant],
        { color: color ? color(theme) : theme.colors.textPrimary },
        style,
      ]}
    >
      {children}
    </RNText>
  );
}

interface SurfaceProps {
  children?: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  padding?: number;
}

export function Surface({ children, style, padding = spacing.space4 }: SurfaceProps) {
  const theme = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.surface,
          borderRadius: radius.radiusMD,
          borderWidth: 1,
          borderColor: theme.colors.border,
          padding,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'text';
}

export function AppButton({ label, onPress, disabled, loading, variant = 'primary' }: PrimaryButtonProps) {
  const theme = useTheme();
  const isPrimary = variant === 'primary';
  const backgroundColor = isPrimary ? theme.colors.primary : 'transparent';
  const textColor = variant === 'text' ? theme.colors.primary : isPrimary ? theme.colors.onPrimary : theme.colors.textPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        {
          backgroundColor: pressed && isPrimary ? theme.colors.primaryHover : backgroundColor,
          borderRadius: radius.radiusFull,
          borderWidth: variant === 'secondary' ? 1 : 0,
          borderColor: theme.colors.border,
          paddingHorizontal: spacing.space6,
          minHeight: 48,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: spacing.space2,
          opacity: disabled ? 0.5 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <RNText style={[typography.button, { color: textColor }]}>{label}</RNText>
      )}
    </Pressable>
  );
}

interface EmptyStateProps {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, message, actionLabel, onAction }: EmptyStateProps) {
  const theme = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: spacing.space12, paddingHorizontal: spacing.space5 }}>
      <AppText variant="heading4" style={{ textAlign: 'center', marginBottom: spacing.space2 }}>
        {title}
      </AppText>
      <AppText variant="body" color={(t) => t.colors.textSecondary} style={{ textAlign: 'center', marginBottom: spacing.space5 }}>
        {message}
      </AppText>
      {actionLabel && onAction ? (
        <View style={{ minWidth: 180 }}>
          <AppButton label={actionLabel} onPress={onAction} />
        </View>
      ) : null}
      <View style={{ height: 1, backgroundColor: theme.colors.divider, alignSelf: 'stretch', marginTop: spacing.space6 }} />
    </View>
  );
}

export function LoadingIndicator({ label }: { label?: string }) {
  const theme = useTheme();
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.space10, gap: spacing.space3 }}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      {label ? (
        <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
          {label}
        </AppText>
      ) : null}
    </View>
  );
}

export function Divider() {
  const theme = useTheme();
  return <View style={{ height: 1, backgroundColor: theme.colors.divider }} />;
}

export function Spacer({ size = spacing.space4 }: { size?: number }) {
  return <View style={{ height: size }} />;
}

export function Badge({ label, tone = 'primary' }: { label: string; tone?: 'primary' | 'accent' | 'neutral' }) {
  const theme = useTheme();
  const backgroundColor =
    tone === 'primary' ? theme.colors.primarySoft : tone === 'accent' ? theme.colors.accentSoft : theme.colors.surfaceSecondary;
  const color = tone === 'primary' ? theme.colors.primary : tone === 'accent' ? theme.colors.accent : theme.colors.textSecondary;
  return (
    <View
      accessibilityLabel={label}
      style={{
        backgroundColor,
        borderRadius: radius.radiusFull,
        paddingHorizontal: spacing.space3,
        paddingVertical: spacing.space1,
        alignSelf: 'flex-start',
      }}
    >
      <RNText style={[typography.caption, { color }]}>{label}</RNText>
    </View>
  );
}

export { fontFamilies };
