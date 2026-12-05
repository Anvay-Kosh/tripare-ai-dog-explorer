import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { radius } from '@/theme/radius';
import { dimensions } from '@/theme/dimensions';
import { AppIcon, type IconName } from '@/theme/icons';
import { PressableScale } from '@/components/ui/PressableScale';
import { AppText } from '@/components/ui/Text';

const TAB_ICONS: Record<string, IconName> = {
  index: 'explore',
  discover: 'discover',
  favorites: 'favorites',
};

export interface CustomTabBarProps {
  state: {
    index: number;
    routes: { key: string; name: string; params?: object }[];
  };
  descriptors: Record<
    string,
    | {
        options?: {
          title?: string;
          tabBarLabel?: unknown;
          tabBarAccessibilityLabel?: string;
        };
      }
    | undefined
  >;
  navigateToTab?: (routeKey: string) => void;
  navigation?: {
    emit: (event: { type: 'tabPress'; target: string; canPreventDefault: true }) => {
      defaultPrevented: boolean;
    };
    navigate: (name: string, params?: object) => void;
  };
  emitter?: {
    emit: (event: { type: 'tabPress'; target: string; canPreventDefault: true }) => {
      defaultPrevented: boolean;
    };
  };
}

export function CustomTabBar({
  state,
  descriptors,
  navigation,
  navigateToTab,
  emitter,
}: CustomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          paddingBottom: Math.max(insets.bottom, spacing.space2),
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const descriptor = descriptors[route.key];
        const options = descriptor?.options;
        const label =
          typeof options?.tabBarLabel === 'string'
            ? options.tabBarLabel
            : (options?.title ?? route.name);
        const focused = state.index === index;
        const iconName = TAB_ICONS[route.name] ?? 'explore';
        const color = focused ? theme.colors.primary : theme.colors.textMuted;

        const onPress = () => {
          const emitTarget = navigation ?? emitter;
          const event = emitTarget
            ? emitTarget.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              })
            : { defaultPrevented: false };

          if (!focused && !event.defaultPrevented) {
            void Haptics.selectionAsync().catch(() => {});
            if (navigateToTab) {
              navigateToTab(route.key);
            } else {
              navigation?.navigate(route.name, route.params);
            }
          }
        };

        return (
          <PressableScale
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={options?.tabBarAccessibilityLabel ?? `${label} tab`}
            onPress={onPress}
            scaleTo={0.94}
            radius={radius.radiusLG}
            style={[
              styles.tabItem,
              focused ? { backgroundColor: theme.colors.primarySoft } : undefined,
            ]}
          >
            <AppIcon
              name={iconName}
              size={22}
              color={color}
              filled={focused && iconName === 'favorites'}
            />
            <AppText variant="caption" style={{ color }}>
              {label}
            </AppText>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: spacing.space2,
    paddingHorizontal: spacing.space4,
    gap: spacing.space2,
  },
  tabItem: {
    flex: 1,
    minHeight: dimensions.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: spacing.space1,
  },
});
