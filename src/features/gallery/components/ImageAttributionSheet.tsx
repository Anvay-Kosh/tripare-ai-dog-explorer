import { BottomSheet } from '@/components/ui/BottomSheet';
import { AppButton, Badge } from '@/components/ui/Button';
import { Divider } from '@/components/ui/Surface';
import { AppText } from '@/components/ui/Text';
import type { ImageAttribution } from '@/domain/entities/types';
import { spacing } from '@/theme/spacing';
import * as WebBrowser from 'expo-web-browser';
import { StyleSheet, View } from 'react-native';

function isHttpUrl(url: string | null): url is string {
  return typeof url === 'string' && (url.startsWith('https://') || url.startsWith('http://'));
}

export function ImageAttributionSheet({
  visible,
  attribution,
  onClose,
}: {
  visible: boolean;
  attribution: ImageAttribution | null;
  onClose: () => void;
}) {
  if (!attribution) return null;

  const openSafeUrl = (url: string | null) => {
    if (!isHttpUrl(url)) return;
    void WebBrowser.openBrowserAsync(url).catch(() => {});
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Image attribution"
      subtitle="Credit and licensing from Dog API v2"
    >
      <View style={styles.content}>
        <View style={styles.row}>
          <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
            Photographer / Author
          </AppText>
          <AppText variant="body" style={styles.value}>
            {attribution.author ?? 'Not available'}
          </AppText>
        </View>

        <Divider />

        <View style={styles.row}>
          <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
            License
          </AppText>
          <Badge label={attribution.license ?? 'Not available'} tone="primary" />
        </View>

        <View style={styles.row}>
          <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
            Source
          </AppText>
          <AppText variant="body" style={styles.value}>
            {attribution.source ?? 'Not available'}
          </AppText>
        </View>

        <View style={styles.linksRow}>
          {isHttpUrl(attribution.licenseUrl) ? (
            <View style={styles.linkBtn}>
              <AppButton
                label="View license"
                variant="secondary"
                icon="externalLink"
                onPress={() => openSafeUrl(attribution.licenseUrl)}
              />
            </View>
          ) : null}
          {isHttpUrl(attribution.sourceUrl) ? (
            <View style={styles.linkBtn}>
              <AppButton
                label="View source"
                variant="secondary"
                icon="externalLink"
                onPress={() => openSafeUrl(attribution.sourceUrl)}
              />
            </View>
          ) : null}
        </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.space5,
    gap: spacing.space3,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.space3,
  },
  value: {
    flex: 1,
    textAlign: 'right',
  },
  linksRow: {
    flexDirection: 'row',
    gap: spacing.space3,
    marginTop: spacing.space2,
  },
  linkBtn: {
    flex: 1,
  },
});
