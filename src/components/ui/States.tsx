import { useTheme } from '@/theme/ThemeProvider';
import { duration } from '@/theme/animation';
import { AppIcon, type IconName } from '@/theme/icons';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { AppButton } from './Button';
import { AppText } from './Text';

export function Skeleton({
  width = '100%',
  height = 16,
  borderRadius = radius.radiusSM,
  active = true,
}: {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  active?: boolean;
}) {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(0.55);

  useEffect(() => {
    if (!active || reduceMotion) {
      cancelAnimation(opacity);
      opacity.value = 0.65;
      return;
    }
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.95, { duration: duration.emphasis }),
        withTiming(0.45, { duration: duration.emphasis }),
      ),
      -1,
      false,
    );
    return () => cancelAnimation(opacity);
  }, [active, reduceMotion, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          borderCurve: 'continuous',
          backgroundColor: theme.colors.surfaceSecondary,
        },
        animatedStyle,
      ]}
    />
  );
}

export function LoadingIndicator({ label }: { label?: string }) {
  const theme = useTheme();
  return (
    <View
      style={styles.loadingWrap}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label ?? 'Loading content'}
    >
      <ActivityIndicator size="large" color={theme.colors.primary} />
      {label ? (
        <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
          {label}
        </AppText>
      ) : null}
    </View>
  );
}

export function EmptyState({
  icon = 'explore',
  title,
  message,
  actionLabel,
  onAction,
}: {
  icon?: IconName;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.emptyWrap}>
      <View
        style={[
          styles.emptyIconCircle,
          { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.border },
        ]}
      >
        <AppIcon name={icon} size={26} color={theme.colors.primary} />
      </View>
      <AppText variant="heading4" accessibilityRole="header" style={styles.centerText}>
        {title}
      </AppText>
      <AppText variant="body" color={(t) => t.colors.textSecondary} style={styles.centerMessage}>
        {message}
      </AppText>
      {actionLabel && onAction ? (
        <View style={styles.actionWrap}>
          <AppButton label={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  actionLabel = 'Try again',
  onRetry,
}: {
  title?: string;
  message: string;
  actionLabel?: string;
  onRetry?: () => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.emptyWrap} accessibilityRole="alert">
      <View
        style={[
          styles.emptyIconCircle,
          { backgroundColor: theme.colors.accentSoft, borderColor: theme.colors.border },
        ]}
      >
        <AppIcon name="alert" size={26} color={theme.colors.error} />
      </View>
      <AppText variant="heading4" accessibilityRole="header" style={styles.centerText}>
        {title}
      </AppText>
      <AppText variant="body" color={(t) => t.colors.textSecondary} style={styles.centerMessage}>
        {message}
      </AppText>
      {onRetry ? (
        <View style={styles.actionWrap}>
          <AppButton label={actionLabel} onPress={onRetry} icon="refresh" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.space10,
    gap: spacing.space3,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.space12,
    paddingHorizontal: spacing.space5,
    gap: spacing.space3,
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.space1,
  },
  centerText: {
    textAlign: 'center',
  },
  centerMessage: {
    textAlign: 'center',
    maxWidth: 320,
  },
  actionWrap: {
    minWidth: 180,
    marginTop: spacing.space2,
  },
});
