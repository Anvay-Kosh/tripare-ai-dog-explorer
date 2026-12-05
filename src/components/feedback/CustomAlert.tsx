import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { radius } from '@/theme/radius';
import { elevation } from '@/theme/elevation';
import { AppText } from '@/components/ui/Text';
import { AppButton } from '@/components/ui/Button';
import { useRootStore } from '@/store/useRootStore';

export function CustomAlertOverlay() {
  const alert = useRootStore((s) => s.alert);
  const hideAlert = useRootStore((s) => s.hideAlert);
  const theme = useTheme();

  if (!alert) return null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={hideAlert} statusBarTranslucent>
      <View style={[styles.overlay, { backgroundColor: theme.colors.overlay }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss dialog"
          style={StyleSheet.absoluteFill}
          onPress={hideAlert}
        />
        <View
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={[
            styles.dialog,
            elevation.modal,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: radius.radiusXL,
            },
          ]}
        >
          <AppText variant="heading4" accessibilityRole="header">
            {alert.title}
          </AppText>
          {alert.message ? (
            <AppText variant="body" color={(t) => t.colors.textSecondary}>
              {alert.message}
            </AppText>
          ) : null}
          <View style={styles.actions}>
            {alert.cancelText !== null ? (
              <View style={styles.actionFlex}>
                <AppButton
                  label={alert.cancelText ?? 'Cancel'}
                  variant="secondary"
                  onPress={() => {
                    hideAlert();
                    alert.onCancel?.();
                  }}
                />
              </View>
            ) : null}
            <View style={styles.actionFlex}>
              <AppButton
                label={alert.confirmText ?? 'Confirm'}
                variant={alert.destructive ? 'danger' : 'primary'}
                onPress={() => {
                  hideAlert();
                  alert.onConfirm?.();
                }}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.space6,
  },
  dialog: {
    padding: spacing.space5,
    borderWidth: 1,
    gap: spacing.space3,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.space3,
    marginTop: spacing.space2,
  },
  actionFlex: {
    flex: 1,
  },
});
