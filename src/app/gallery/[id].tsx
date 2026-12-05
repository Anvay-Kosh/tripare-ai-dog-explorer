import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaScreen } from '@/components/layout/ScreenContainer';
import { EmptyState, LoadingIndicator } from '@/components/ui';
import { useBreedDetailQuery } from '@/features/breeds/hooks/useBreedQueries';
import { GalleryViewer } from '@/features/gallery/components/GalleryViewer';

export default function FullScreenGalleryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string; index?: string }>();
  const breedId = typeof params.id === 'string' ? params.id : '';
  const initialIndex = params.index ? Number(params.index) || 0 : 0;

  const { data: breed, isLoading } = useBreedDetailQuery(breedId);

  if (isLoading) {
    return (
      <SafeAreaScreen>
        <LoadingIndicator label="Opening gallery" />
      </SafeAreaScreen>
    );
  }

  if (!breed || breed.images.length === 0) {
    return (
      <SafeAreaScreen>
        <EmptyState
          icon="camera"
          title="No photos available"
          message="No gallery images were found for this breed."
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      </SafeAreaScreen>
    );
  }

  return (
    <GalleryViewer
      breedName={breed.name}
      images={breed.images}
      initialIndex={initialIndex}
      onClose={() => router.back()}
    />
  );
}
