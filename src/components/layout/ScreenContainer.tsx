import React from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type RefreshControlProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { dimensions } from '@/theme/dimensions';
import { AppText } from '@/components/ui/Text';
import { IconButton } from '@/components/ui/Button';

export function SafeAreaScreen({
  children,
  style,
  edges = ['top'],
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
}) {
  const theme = useTheme();
  return (
    <SafeAreaView
      edges={edges}
      style={[styles.flex, { backgroundColor: theme.colors.background }, style]}
    >
      {children}
    </SafeAreaView>
  );
}

export const ScreenContainer = SafeAreaScreen;

export function ScrollContainer({
  children,
  contentContainerStyle,
  refreshControl,
  paddingHorizontal = dimensions.screenPadding,
}: {
  children: React.ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  paddingHorizontal?: number;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={[styles.flex, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={[
        {
          paddingHorizontal,
          paddingBottom: Math.max(insets.bottom, spacing.space6) + spacing.space6,
        },
        contentContainerStyle,
      ]}
      refreshControl={refreshControl}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}

export function ScreenHeader({
  title,
  subtitle,
  showBack = false,
  onBack,
  rightAction,
}: {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <View style={styles.headerRow}>
      {showBack ? (
        <IconButton
          icon="back"
          accessibilityLabel="Go back"
          onPress={() => {
            if (onBack) onBack();
            else if (router.canGoBack()) router.back();
            else router.replace('/');
          }}
        />
      ) : null}
      <View style={styles.headerTitleWrap}>
        <AppText variant="heading2" accessibilityRole="header" numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="bodySmall" color={(t) => t.colors.textSecondary} numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {rightAction ? (
        <View>{rightAction}</View>
      ) : showBack ? (
        <View style={styles.spacer48} />
      ) : null}
    </View>
  );
}

export function SectionHeader({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <AppText variant="heading3" accessibilityRole="header">
        {title}
      </AppText>
      {actionLabel && onAction ? (
        <AppText
          variant="caption"
          color={(t) => t.colors.primary}
          onPress={onAction}
          accessibilityRole="button"
        >
          {actionLabel}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.space3,
    paddingVertical: spacing.space3,
  },
  headerTitleWrap: {
    flex: 1,
    gap: 2,
  },
  spacer48: {
    width: dimensions.minTouchTarget,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.space3,
  },
});
