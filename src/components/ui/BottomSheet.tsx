import { useTheme } from '@/theme/ThemeProvider';
import { duration, springs } from '@/theme/animation';
import { elevation } from '@/theme/elevation';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import React, { useEffect } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from './Button';
import { AppText } from './Text';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function BottomSheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: BottomSheetProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const translateY = useSharedValue(480);

  const dragGesture = Gesture.Pan()
    .activeOffsetY([12, 1000])
    .onUpdate((e) => {
      if (e.translationY > 0) {
        translateY.value = e.translationY;
      }
    })
    .onEnd((e) => {
      if (e.translationY > 110 || e.velocityY > 750) {
        runOnJS(onClose)();
      } else {
        translateY.value = reduceMotion ? 0 : withSpring(0, springs.responsiveSpring);
      }
    });

  useEffect(() => {
    if (visible) {
      translateY.value = reduceMotion ? 0 : withSpring(0, springs.gentleSpring);
    } else {
      translateY.value = reduceMotion ? 480 : withTiming(480, { duration: duration.fast });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, reduceMotion]);

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'none' : 'fade'}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <GestureHandlerRootView style={styles.root}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss sheet"
          onPress={onClose}
          style={[styles.backdrop, { backgroundColor: theme.colors.overlay }]}
        />
        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            elevation.modal,
            sheetAnimatedStyle,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderTopLeftRadius: radius.radiusXL,
              borderTopRightRadius: radius.radiusXL,
              paddingBottom: Math.max(insets.bottom, spacing.space4),
            },
          ]}
        >
          <GestureDetector gesture={dragGesture}>
            <View>
              <View style={styles.handleRow}>
                <View style={[styles.handle, { backgroundColor: theme.colors.border }]} />
              </View>
              <View style={[styles.header, { borderBottomColor: theme.colors.divider }]}>
                <View style={styles.headerText}>
                  <AppText variant="heading4" accessibilityRole="header">
                    {title}
                  </AppText>
                  {subtitle ? (
                    <AppText variant="caption" color={(t) => t.colors.textSecondary}>
                      {subtitle}
                    </AppText>
                  ) : null}
                </View>
                <IconButton
                  icon="close"
                  accessibilityLabel={`Close ${title}`}
                  onPress={onClose}
                  tone="ghost"
                />
              </View>
            </View>
          </GestureDetector>

          <View style={styles.body}>{children}</View>

          {footer ? (
            <View style={[styles.footer, { borderTopColor: theme.colors.divider }]}>{footer}</View>
          ) : null}
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  sheet: {
    maxHeight: '88%',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  handleRow: {
    alignItems: 'center',
    paddingTop: spacing.space2,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.space5,
    paddingVertical: spacing.space3,
    borderBottomWidth: 1,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  body: {
    flexShrink: 1,
  },
  footer: {
    borderTopWidth: 1,
    paddingHorizontal: spacing.space5,
    paddingTop: spacing.space3,
  },
});
