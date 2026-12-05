import { AppButton, Badge, IconButton } from '@/components/ui/Button';
import { AppText } from '@/components/ui/Text';
import type { BreedImage as BreedImageModel } from '@/domain/entities/types';
import { useDatabase } from '@/providers/AppProviders';
import { duration } from '@/theme/animation';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { Image } from 'expo-image';
import { StatusBar, setStatusBarStyle } from 'expo-status-bar';
import { useTheme } from '@/theme/ThemeProvider';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ImageAttributionSheet } from './ImageAttributionSheet';

function ZoomableSlide({
  uri,
  width,
  height,
  accessibilityLabel,
}: {
  uri: string;
  width: number;
  height: number;
  accessibilityLabel: string;
}) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);

  const pinch = Gesture.Pinch()
    .onUpdate((e) => {
      const next = Math.max(1, Math.min(3, savedScale.value * e.scale));
      scale.value = next;
    })
    .onEnd(() => {
      if (scale.value < 1.1) {
        scale.value = reduceMotion ? 1 : withTiming(1, { duration: duration.fast });
        savedScale.value = 1;
      } else {
        savedScale.value = scale.value;
      }
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      const target = savedScale.value > 1.2 ? 1 : 2.2;
      savedScale.value = target;
      scale.value = reduceMotion ? target : withTiming(target, { duration: duration.fast });
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={Gesture.Simultaneous(pinch, doubleTap)}>
      <Animated.View style={[styles.slide, { width, height }, animatedStyle]}>
        <Image
          source={{ uri }}
          style={{ width: width - spacing.space4, height: height - spacing.space4 }}
          contentFit="contain"
          cachePolicy="memory-disk"
          accessibilityLabel={accessibilityLabel}
        />
      </Animated.View>
    </GestureDetector>
  );
}

export function GalleryViewer({
  breedName,
  images,
  initialIndex = 0,
  onClose,
}: {
  breedName: string;
  images: BreedImageModel[];
  initialIndex?: number;
  onClose: () => void;
}) {
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const { imageCache, imagePrefetch } = useDatabase();

  useEffect(() => {
    try {
      setStatusBarStyle('light', true);
    } catch {
      // ignore in test environments
    }
    return () => {
      try {
        setStatusBarStyle(theme.dark ? 'light' : 'dark', true);
      } catch {
        // ignore in test environments
      }
    };
  }, [theme.dark]);
  const safeInitial = Math.max(0, Math.min(initialIndex, Math.max(0, images.length - 1)));
  const [activeIndex, setActiveIndex] = useState(safeInitial);
  const [attributionOpen, setAttributionOpen] = useState(false);
  const [cachedStatusMap, setCachedStatusMap] = useState<Record<string, boolean>>({});
  const listRef = useRef<FlatList<BreedImageModel>>(null);

  const activeImage = images[activeIndex] ?? null;

  useEffect(() => {
    if (!imagePrefetch || images.length === 0) return;
    const controller = new AbortController();
    void imagePrefetch.prefetchAdjacentGalleryImages(images, activeIndex, controller.signal);
    return () => controller.abort();
  }, [activeIndex, images, imagePrefetch]);

  useEffect(() => {
    if (!imageCache || !activeImage) return;
    const targetUrl = activeImage.large ?? activeImage.medium ?? activeImage.thumb;
    if (!targetUrl) return;
    let mounted = true;
    void imageCache.resolveImageUri(targetUrl).then((resolved) => {
      if (mounted && resolved && !resolved.startsWith('http')) {
        setCachedStatusMap((prev) => ({ ...prev, [activeImage.id]: true }));
      }
    });
    return () => {
      mounted = false;
    };
  }, [activeImage, imageCache]);

  const onMomentumEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (width <= 0) return;
      const next = Math.round(event.nativeEvent.contentOffset.x / width);
      setActiveIndex(Math.max(0, Math.min(next, images.length - 1)));
    },
    [width, images.length],
  );

  const isOfflineCached = activeImage ? Boolean(cachedStatusMap[activeImage.id]) : false;

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.topBar}>
        <IconButton
          icon="close"
          accessibilityLabel="Close gallery"
          onPress={onClose}
          tone="ghost"
          iconColor="#FFFFFF"
        />
        <View style={styles.topCenter}>
          <AppText
            variant="heading4"
            accessibilityRole="header"
            style={styles.whiteText}
            numberOfLines={1}
          >
            {breedName}
          </AppText>
          <AppText variant="caption" style={styles.mutedWhite}>
            {images.length > 0 ? `${activeIndex + 1} of ${images.length}` : '0 of 0'}
          </AppText>
        </View>
        <IconButton
          icon="info"
          accessibilityLabel="View image attribution"
          onPress={() => setAttributionOpen(true)}
          tone="ghost"
          iconColor="#FFFFFF"
        />
      </View>

      <FlatList
        ref={listRef}
        data={images}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={safeInitial}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        keyExtractor={(item) => item.id}
        onMomentumScrollEnd={onMomentumEnd}
        renderItem={({ item, index }) => {
          const uri = item.large ?? item.medium ?? item.thumb ?? item.url;
          return (
            <ZoomableSlide
              uri={uri}
              width={width}
              height={height * 0.7}
              accessibilityLabel={`${breedName} gallery photo ${index + 1} of ${images.length}`}
            />
          );
        }}
      />

      {activeImage ? (
        <View style={[styles.bottomBar, { borderTopColor: 'rgba(255,255,255,0.12)' }]}>
          <View style={styles.metaColumn}>
            <AppText variant="bodySmall" style={styles.whiteText} numberOfLines={1}>
              {activeImage.attribution.author ?? 'Author not available'}
            </AppText>
            <AppText variant="caption" style={styles.mutedWhite} numberOfLines={1}>
              {activeImage.attribution.license ?? 'License not available'}
              {activeImage.attribution.source ? ` · ${activeImage.attribution.source}` : ''}
            </AppText>
          </View>
          <View style={styles.bottomRight}>
            <Badge label={isOfflineCached ? 'Saved offline' : 'Gallery'} tone="neutral" />
            <AppButton
              label="Credits"
              variant="secondary"
              onPress={() => setAttributionOpen(true)}
            />
          </View>
        </View>
      ) : null}

      <ImageAttributionSheet
        visible={attributionOpen}
        attribution={activeImage?.attribution ?? null}
        onClose={() => setAttributionOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0E1210',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.space3,
    paddingVertical: spacing.space2,
  },
  topCenter: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  slide: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.space3,
    paddingHorizontal: spacing.space5,
    paddingVertical: spacing.space4,
    borderTopWidth: 1,
  },
  metaColumn: {
    flex: 1,
    gap: 2,
  },
  bottomRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.space2,
    borderRadius: radius.radiusMD,
  },
  whiteText: {
    color: '#FFFFFF',
  },
  mutedWhite: {
    color: '#C7CCC8',
  },
});
