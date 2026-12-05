import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { radius } from '@/theme/radius';
import { elevation } from '@/theme/elevation';
import { AppIcon } from '@/theme/icons';
import { AppText } from '@/components/ui/Text';
import { useRootStore } from '@/store/useRootStore';

export function ToastOverlay() {
  const toasts = useRootStore((s) => s.toasts);
  const dismissToast = useRootStore((s) => s.dismissToast);
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  if (toasts.length === 0) return null;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.container, { top: Math.max(insets.top, spacing.space4) + spacing.space2 }]}
    >
      {toasts.map((item) => {
        const iconName =
          item.type === 'success' ? 'checkCircle' : item.type === 'error' ? 'alert' : 'info';
        const iconColor =
          item.type === 'success'
            ? theme.colors.success
            : item.type === 'error'
              ? theme.colors.error
              : item.type === 'warning'
                ? theme.colors.warning
                : theme.colors.primary;

        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={`Dismiss notification: ${item.message}`}
            onPress={() => dismissToast(item.id)}
            style={[
              styles.toast,
              elevation.floating,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: radius.radiusLG,
              },
            ]}
          >
            <AppIcon name={iconName} size={20} color={iconColor} />
            <AppText variant="bodySmall" style={styles.toastText} numberOfLines={2}>
              {item.message}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: spacing.space4,
    right: spacing.space4,
    zIndex: 100,
    gap: spacing.space2,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.space3,
    paddingHorizontal: spacing.space4,
    paddingVertical: spacing.space3,
    borderWidth: 1,
  },
  toastText: {
    flex: 1,
  },
});
