import { AppText } from '@/components/ui/Text';
import type { ImageVariant } from '@/domain/entities/types';
import { useDatabase } from '@/providers/AppProviders';
import { useTheme } from '@/theme/ThemeProvider';
import { AppIcon } from '@/theme/icons';
import { Image, type ImageContentFit } from 'expo-image';
import { useEffect, useState } from 'react';
import { StyleSheet, View, type ImageStyle, type StyleProp } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

export interface BreedImageProps {
  uri: string | null;
  localUri?: string | null;
  cacheVariant?: ImageVariant;
  cacheOnLoad?: boolean;
  style?: StyleProp<ImageStyle>;
  contentFit?: ImageContentFit;
  accessibilityLabel?: string;
}

export function ImagePlaceholder({
  style,
  label,
}: {
  style?: StyleProp<ImageStyle>;
  label?: string;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.placeholder, { backgroundColor: theme.colors.surfaceSecondary }, style]}>
      <AppIcon name="camera" size={22} color={theme.colors.textMuted} />
      {label ? (
        <AppText variant="caption" color={(t) => t.colors.textMuted}>
          {label}
        </AppText>
      ) : null}
    </View>
  );
}

export function ImageErrorPlaceholder({ style }: { style?: StyleProp<ImageStyle> }) {
  return <ImagePlaceholder style={style} label="Photo unavailable" />;
}

export function BreedImage({
  uri,
  localUri,
  cacheVariant = 'thumb',
  cacheOnLoad = false,
  style,
  contentFit = 'cover',
  accessibilityLabel,
}: BreedImageProps) {
  const { imageCache } = useDatabase();
  const reduceMotion = useReducedMotion();
  const [failedLocalUri, setFailedLocalUri] = useState<string | null>(null);
  const [cachedOverride, setCachedOverride] = useState<{ base: string; resolved: string } | null>(
    null,
  );
  const [failedRemoteUri, setFailedRemoteUri] = useState<string | null>(null);

  const effectiveLocalUri = localUri && failedLocalUri !== localUri ? localUri : null;
  const cachedTarget = cachedOverride?.base === uri ? cachedOverride.resolved : null;
  const resolvedUri = effectiveLocalUri ?? cachedTarget ?? uri;
  const failed = resolvedUri !== null && failedRemoteUri === resolvedUri;

  useEffect(() => {
    if (!uri || effectiveLocalUri || !imageCache) return;

    let active = true;
    void (async () => {
      const target =
        cacheOnLoad || failedLocalUri !== null
          ? await imageCache.ensureCached(uri, { variant: cacheVariant })
          : await imageCache.resolveImageUri(uri);
      if (active && target && target !== uri) {
        setCachedOverride({ base: uri, resolved: target });
      }
    })();

    return () => {
      active = false;
    };
  }, [uri, effectiveLocalUri, failedLocalUri, cacheVariant, cacheOnLoad, imageCache]);

  if (!resolvedUri) {
    return <ImagePlaceholder style={style} />;
  }

  if (failed) {
    return <ImageErrorPlaceholder style={style} />;
  }

  return (
    <Image
      source={{ uri: resolvedUri }}
      style={style}
      contentFit={contentFit}
      transition={reduceMotion ? 0 : 180}
      cachePolicy="memory-disk"
      accessibilityLabel={accessibilityLabel}
      onError={() => {
        if (effectiveLocalUri && resolvedUri === effectiveLocalUri) {
          setFailedLocalUri(effectiveLocalUri);
          return;
        }
        if (cachedTarget && resolvedUri === cachedTarget) {
          setCachedOverride(null);
          return;
        }
        setFailedRemoteUri(resolvedUri);
      }}
    />
  );
}

export const BreedThumbnail = BreedImage;

const styles = StyleSheet.create({
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});
