import { dimensions } from '@/theme/dimensions';
import { AppIcon, type IconName } from '@/theme/icons';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { useTheme } from '@/theme/ThemeProvider';
import { typography } from '@/theme/typography';
import * as Haptics from 'expo-haptics';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { PressableScale } from './PressableScale';
import { AppText } from './Text';

export interface AppButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'text' | 'danger';
  icon?: IconName;
  accessibilityLabel?: string;
}

export function AppButton({
  label,
  onPress,
  disabled,
  loading,
  variant = 'primary',
  icon,
  accessibilityLabel,
}: AppButtonProps) {
  const theme = useTheme();
  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';

  const backgroundColor = isPrimary
    ? theme.colors.primary
    : isDanger
      ? theme.colors.error
      : variant === 'secondary'
        ? theme.colors.surface
        : 'transparent';

  const textColor =
    variant === 'text'
      ? theme.colors.primary
      : isPrimary
        ? theme.colors.onPrimary
        : isDanger
          ? '#FFFFFF'
          : theme.colors.textPrimary;

  const handlePress = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress();
  };

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      onPress={handlePress}
      disabled={disabled || loading}
      scaleTo={0.97}
      radius={radius.radiusFull}
      style={[
        styles.button,
        {
          backgroundColor,
          borderWidth: variant === 'secondary' ? 1 : 0,
          borderColor: theme.colors.border,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <View style={styles.buttonContent}>
          {icon ? <AppIcon name={icon} size={18} color={textColor} /> : null}
          <AppText variant="button" style={{ color: textColor }}>
            {label}
          </AppText>
        </View>
      )}
    </PressableScale>
  );
}

export function PrimaryButton(props: Omit<AppButtonProps, 'variant'>) {
  return <AppButton {...props} variant="primary" />;
}

export function SecondaryButton(props: Omit<AppButtonProps, 'variant'>) {
  return <AppButton {...props} variant="secondary" />;
}

export function TextButton(props: Omit<AppButtonProps, 'variant'>) {
  return <AppButton {...props} variant="text" />;
}

export interface IconButtonProps {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
  size?: number;
  iconColor?: string;
  filled?: boolean;
  tone?: 'surface' | 'soft' | 'ghost';
  disabled?: boolean;
}

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  size = 20,
  iconColor,
  filled = false,
  tone = 'surface',
  disabled = false,
}: IconButtonProps) {
  const theme = useTheme();
  const backgroundColor =
    tone === 'surface'
      ? theme.colors.surface
      : tone === 'soft'
        ? theme.colors.primarySoft
        : 'transparent';

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={disabled}
      scaleTo={0.92}
      radius={radius.radiusFull}
      hitSlop={6}
      style={[
        styles.iconButton,
        {
          backgroundColor,
          borderWidth: tone === 'surface' ? 1 : 0,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <AppIcon
        name={icon}
        size={size}
        color={iconColor ?? theme.colors.textPrimary}
        filled={filled}
      />
    </PressableScale>
  );
}

export function Badge({
  label,
  tone = 'primary',
}: {
  label: string;
  tone?: 'primary' | 'accent' | 'neutral' | 'success' | 'warning' | 'error';
}) {
  const theme = useTheme();
  const backgroundColor =
    tone === 'primary'
      ? theme.colors.primarySoft
      : tone === 'accent'
        ? theme.colors.accentSoft
        : tone === 'success'
          ? theme.colors.primarySoft
          : tone === 'warning'
            ? theme.colors.accentSoft
            : tone === 'error'
              ? theme.colors.accentSoft
              : theme.colors.surfaceSecondary;

  const color =
    tone === 'primary'
      ? theme.colors.primary
      : tone === 'accent'
        ? theme.colors.accent
        : tone === 'success'
          ? theme.colors.success
          : tone === 'warning'
            ? theme.colors.warning
            : tone === 'error'
              ? theme.colors.error
              : theme.colors.textSecondary;

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={label}
      style={[
        styles.badge,
        {
          backgroundColor,
          borderRadius: radius.radiusFull,
        },
      ]}
    >
      <AppText variant="caption" style={[typography.caption, { color }]}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: spacing.space6,
    minHeight: dimensions.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.space2,
  },
  iconButton: {
    width: dimensions.minTouchTarget,
    height: dimensions.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    paddingHorizontal: spacing.space3,
    paddingVertical: spacing.space1,
    alignSelf: 'flex-start',
  },
});
