import { dimensions } from '@/theme/dimensions';
import { AppIcon } from '@/theme/icons';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { useTheme } from '@/theme/ThemeProvider';
import { typography } from '@/theme/typography';
import React from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { PressableScale } from './PressableScale';
import { AppText } from './Text';

export interface SearchInputProps extends Omit<TextInputProps, 'style'> {
  value: string;
  onChangeText: (text: string) => void;
  onClear?: () => void;
  focused?: boolean;
}

export function SearchInput({
  value,
  onChangeText,
  onClear,
  placeholder = 'Search breeds, names or characteristics',
  ...rest
}: SearchInputProps) {
  const theme = useTheme();
  const [isFocused, setIsFocused] = React.useState(false);

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.searchBox,
        {
          backgroundColor: theme.colors.surface,
          borderColor: isFocused ? theme.colors.primary : theme.colors.border,
          borderRadius: radius.radiusFull,
          borderCurve: 'continuous',
        },
      ]}
    >
      <AppIcon
        name="search"
        size={18}
        color={isFocused ? theme.colors.primary : theme.colors.textMuted}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textMuted}
        accessibilityLabel={rest.accessibilityLabel ?? placeholder}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        style={[typography.body, styles.searchInput, { color: theme.colors.textPrimary }]}
        {...rest}
      />
      {value.length > 0 ? (
        <ClearButton
          onPress={() => {
            onChangeText('');
            onClear?.();
          }}
        />
      ) : null}
    </View>
  );
}

export function ClearButton({
  onPress,
  accessibilityLabel = 'Clear input',
}: {
  onPress: () => void;
  accessibilityLabel?: string;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={10}
      style={[styles.clearButton, { backgroundColor: theme.colors.surfaceSecondary }]}
    >
      <AppIcon name="close" size={14} color={theme.colors.textSecondary} />
    </Pressable>
  );
}

export interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}

export function SelectionChip({
  label,
  selected,
  onPress,
  disabled = false,
  accessibilityLabel,
}: ChipProps) {
  const theme = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected, disabled }}
      onPress={onPress}
      disabled={disabled}
      scaleTo={0.96}
      radius={radius.radiusFull}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? theme.colors.primary : theme.colors.surface,
          borderColor: selected ? theme.colors.primary : theme.colors.border,
        },
      ]}
    >
      <AppText
        variant="caption"
        style={{ color: selected ? theme.colors.onPrimary : theme.colors.textPrimary }}
      >
        {label}
      </AppText>
    </PressableScale>
  );
}

export const FilterChip = SelectionChip;

export function Checkbox({
  label,
  checked,
  onPress,
}: {
  label: string;
  checked: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      onPress={onPress}
      style={styles.controlRow}
    >
      <View
        style={[
          styles.checkboxBox,
          {
            backgroundColor: checked ? theme.colors.primary : theme.colors.surface,
            borderColor: checked ? theme.colors.primary : theme.colors.border,
          },
        ]}
      >
        {checked ? <AppIcon name="check" size={14} color={theme.colors.onPrimary} /> : null}
      </View>
      <AppText variant="body">{label}</AppText>
    </Pressable>
  );
}

export function RadioButton({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={styles.controlRow}
    >
      <View
        style={[
          styles.radioOuter,
          { borderColor: selected ? theme.colors.primary : theme.colors.border },
        ]}
      >
        {selected ? (
          <View style={[styles.radioInner, { backgroundColor: theme.colors.primary }]} />
        ) : null}
      </View>
      <AppText variant="body">{label}</AppText>
    </Pressable>
  );
}

export function Toggle({
  label,
  value,
  onValueChange,
}: {
  label: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onValueChange(!value)}
      style={styles.toggleTrackWrap}
    >
      <View
        style={[
          styles.toggleTrack,
          {
            backgroundColor: value ? theme.colors.primary : theme.colors.surfaceSecondary,
            borderColor: value ? theme.colors.primary : theme.colors.border,
          },
        ]}
      >
        <View
          style={[
            styles.toggleThumb,
            {
              backgroundColor: theme.colors.surface,
              transform: [{ translateX: value ? 18 : 2 }],
            },
          ]}
        />
      </View>
    </Pressable>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const theme = useTheme();
  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.segmentedWrap,
        {
          backgroundColor: theme.colors.surfaceSecondary,
          borderColor: theme.colors.border,
          borderRadius: radius.radiusFull,
        },
      ]}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="tab"
            accessibilityLabel={opt.label}
            accessibilityState={{ selected }}
            onPress={() => onChange(opt.value)}
            style={[
              styles.segmentedItem,
              {
                backgroundColor: selected ? theme.colors.surface : 'transparent',
                borderRadius: radius.radiusFull,
              },
            ]}
          >
            <AppText
              variant="caption"
              style={{ color: selected ? theme.colors.primary : theme.colors.textSecondary }}
            >
              {opt.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

export function TraitSlider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null;
  onChange: (next: number | null) => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.sliderBlock}>
      <View style={styles.sliderHeader}>
        <AppText variant="bodySmall" color={(t) => t.colors.textPrimary}>
          {label}
        </AppText>
        <AppText variant="caption" color={(t) => t.colors.primary}>
          {value === null ? 'Any' : `${value}+ of 5`}
        </AppText>
      </View>
      <View style={styles.sliderRow}>
        {[1, 2, 3, 4, 5].map((score) => {
          const active = value !== null && score <= value;
          const selected = value === score;
          return (
            <Pressable
              key={score}
              accessibilityRole="button"
              accessibilityLabel={`${label} minimum ${score}`}
              accessibilityState={{ selected }}
              onPress={() => onChange(selected ? null : score)}
              style={[
                styles.scorePill,
                {
                  backgroundColor: selected
                    ? theme.colors.primary
                    : active
                      ? theme.colors.primarySoft
                      : theme.colors.surface,
                  borderColor: selected || active ? theme.colors.primary : theme.colors.border,
                },
              ]}
            >
              <AppText
                variant="caption"
                style={{
                  color: selected
                    ? theme.colors.onPrimary
                    : active
                      ? theme.colors.primary
                      : theme.colors.textSecondary,
                }}
              >
                {score}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export const RangeSelector = TraitSlider;

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.space2,
    borderWidth: 1,
    paddingHorizontal: spacing.space4,
    minHeight: dimensions.minTouchTarget,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.space2,
  },
  clearButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: spacing.space3,
    paddingVertical: spacing.space2,
    minHeight: 38,
    justifyContent: 'center',
  },
  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.space3,
    minHeight: dimensions.minTouchTarget,
  },
  checkboxBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  toggleTrackWrap: {
    minWidth: dimensions.minTouchTarget,
    minHeight: dimensions.minTouchTarget,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  toggleTrack: {
    width: 44,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    justifyContent: 'center',
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  segmentedWrap: {
    flexDirection: 'row',
    borderWidth: 1,
    padding: 3,
  },
  segmentedItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 38,
    paddingHorizontal: spacing.space3,
  },
  sliderBlock: {
    gap: spacing.space2,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sliderRow: {
    flexDirection: 'row',
    gap: spacing.space2,
  },
  scorePill: {
    flex: 1,
    minHeight: 40,
    borderRadius: radius.radiusMD,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
