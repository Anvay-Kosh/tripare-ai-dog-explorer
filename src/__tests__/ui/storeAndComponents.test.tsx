import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ThemeContext } from '@/theme/ThemeProvider';
import { lightTheme } from '@/theme/lightTheme';
import { useRootStore } from '@/store/useRootStore';
import { TraitScale } from '@/features/breeds/components/BreedTraitIndicator';
import { OfflineBanner } from '@/components/feedback/SyncIndicators';
import { BreedGridCard } from '@/features/breeds/components/BreedCard';
import type { BreedCardModel } from '@/domain/entities/types';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeContext.Provider value={lightTheme}>{ui}</ThemeContext.Provider>);
}

describe('Single Zustand Root Store & UI Components', () => {
  beforeEach(() => {
    useRootStore.getState().setThemePreference('light');
    useRootStore.getState().resetFilters(false);
  });

  it('defaults to light theme and coordinates filter/UI slices in one store', () => {
    const state = useRootStore.getState();
    expect(state.themePreference).toBe('light');

    state.toggleGroup('herding');
    state.toggleSize('medium');
    state.setTraitThreshold('goodWithChildren', 4);
    expect(useRootStore.getState().activeFilterCount()).toBe(3);

    state.setThemePreference('dark');
    expect(useRootStore.getState().themePreference).toBe('dark');

    state.resetFilters(false);
    expect(useRootStore.getState().activeFilterCount()).toBe(0);
  });

  it('renders TraitScale with human-readable labels and unavailable fallback', () => {
    const { getByText } = renderWithTheme(<TraitScale label="Energy level" value={4} />);
    expect(getByText('Energy level')).toBeTruthy();
    expect(getByText('High (4/5)')).toBeTruthy();

    const { getByText: getMissingText } = renderWithTheme(
      <TraitScale label="Drooling" value={null} />,
    );
    expect(getMissingText('Not available')).toBeTruthy();
  });

  it('renders OfflineBanner only when offline', () => {
    const { queryByText, rerender } = renderWithTheme(
      <OfflineBanner visible={false} lastSyncedAt={Date.now()} />,
    );
    expect(queryByText("You're offline. Showing saved breeds.")).toBeNull();

    rerender(
      <ThemeContext.Provider value={lightTheme}>
        <OfflineBanner visible lastSyncedAt={Date.now()} />
      </ThemeContext.Provider>,
    );
    expect(queryByText("You're offline. Showing saved breeds.")).toBeTruthy();
  });

  it('handles BreedGridCard press and favorite toggle', () => {
    const onPress = jest.fn();
    const onToggleFavorite = jest.fn();
    const card: BreedCardModel = {
      id: 'b-1',
      name: 'Golden Retriever',
      groupId: 'g-1',
      thumbUrl: 'https://images.dogapi.dog/thumb.webp',
      localThumbPath: null,
      sizeLabel: 'large',
      weightMidpointKg: 30,
      minLife: 10,
      maxLife: 12,
      hypoallergenic: false,
      coatLength: 'medium',
      coatType: 'double',
    };

    const { getByLabelText, getByText } = renderWithTheme(
      <BreedGridCard
        breed={card}
        groupName="Sporting Group"
        isFavorite={false}
        onToggleFavorite={onToggleFavorite}
        onPress={onPress}
      />,
    );

    expect(getByText('Golden Retriever')).toBeTruthy();
    expect(getByText('Sporting Group · Large')).toBeTruthy();

    fireEvent.press(getByLabelText('Open Golden Retriever details'));
    expect(onPress).toHaveBeenCalledWith('b-1');

    fireEvent.press(getByLabelText('Add Golden Retriever to favorites'));
    expect(onToggleFavorite).toHaveBeenCalledWith('b-1');
  });
});
