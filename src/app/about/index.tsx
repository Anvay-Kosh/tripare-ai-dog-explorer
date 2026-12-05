import React from 'react';
import { StyleSheet, View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { spacing } from '@/theme/spacing';
import { dimensions } from '@/theme/dimensions';
import { SafeAreaScreen, ScreenHeader, ScrollContainer } from '@/components/layout/ScreenContainer';
import { AppButton, AppText, BrandMark, Divider, Surface } from '@/components/ui';

export default function AboutScreen() {
  const openUrl = (url: string) => {
    void WebBrowser.openBrowserAsync(url).catch(() => {});
  };

  return (
    <SafeAreaScreen>
      <View style={styles.headerWrap}>
        <ScreenHeader title="About Tripare" showBack />
      </View>

      <ScrollContainer>
        <View style={styles.stack}>
          <Surface padding={spacing.space5} style={styles.brandCard}>
            <BrandMark />
            <AppText variant="body" color={(t) => t.colors.textSecondary}>
              Tripare is an offline-first dog breed encyclopedia built to explore characteristics,
              temperament traits, kennel groups, and attributed photography reliably without an
              internet connection.
            </AppText>
          </Surface>

          <View style={styles.section}>
            <AppText variant="heading4" accessibilityRole="header">
              Data source & attribution
            </AppText>
            <Surface padding={spacing.space4} style={styles.card}>
              <AppText variant="body">
                Breed metadata, group classifications, traits, and image attributions are provided
                by Dog API v2.
              </AppText>
              <AppButton
                label="Open Dog API v2 docs"
                variant="secondary"
                icon="externalLink"
                onPress={() => openUrl('https://dogapi.dog/docs/api-v2')}
              />
            </Surface>
          </View>

          <View style={styles.section}>
            <AppText variant="heading4" accessibilityRole="header">
              Photography & licenses
            </AppText>
            <Surface padding={spacing.space4} style={styles.card}>
              <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
                Each photograph in Tripare preserves its original author, license (such as CC0, CC
                BY, and CC BY-SA via Wikimedia Commons), and source link. Inspect individual image
                credits from the full-screen gallery viewer.
              </AppText>
            </Surface>
          </View>

          <View style={styles.section}>
            <AppText variant="heading4" accessibilityRole="header">
              Typography & open-source stack
            </AppText>
            <Surface padding={spacing.space4} style={styles.card}>
              <AppText variant="bodySmall">
                Manrope & DM Sans — SIL Open Font License (OFL 1.1), bundled locally for offline
                rendering.
              </AppText>
              <Divider />
              <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
                Built with Expo SDK 58, React Native, Expo Router, Expo SQLite (FTS5), TanStack
                Query, Zustand, Zod, Expo Image, Reanimated, FlashList, and Lucide Icons.
              </AppText>
            </Surface>
          </View>
        </View>
      </ScrollContainer>
    </SafeAreaScreen>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    paddingHorizontal: dimensions.screenPadding,
  },
  stack: {
    gap: spacing.space6,
    paddingTop: spacing.space2,
  },
  brandCard: {
    gap: spacing.space3,
  },
  section: {
    gap: spacing.space2,
  },
  card: {
    gap: spacing.space3,
  },
});
