import { AppText } from '@/components/ui/Text';
import { interpretTraitScore } from '@/domain/services/breedClassification';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { StyleSheet, View } from 'react-native';

export function TraitScale({ label, value }: { label: string; value: number | null }) {
  const theme = useTheme();
  const interpretation = interpretTraitScore(value);
  const segments = [1, 2, 3, 4, 5];

  return (
    <View
      style={styles.container}
      accessible
      accessibilityLabel={`${label}: ${interpretation}${value !== null ? `, ${value} out of 5` : ''}`}
    >
      <View style={styles.header}>
        <AppText variant="bodySmall" color={(t) => t.colors.textPrimary}>
          {label}
        </AppText>
        <AppText
          variant="caption"
          color={(t) => (value === null ? t.colors.textMuted : t.colors.primary)}
        >
          {value === null ? interpretation : `${interpretation} (${value}/5)`}
        </AppText>
      </View>

      <View style={styles.segmentsRow}>
        {segments.map((step) => {
          const filled = value !== null && step <= value;
          return (
            <View
              key={step}
              style={[
                styles.segment,
                {
                  backgroundColor: filled ? theme.colors.primary : theme.colors.surfaceSecondary,
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}

export const BreedTraitIndicator = TraitScale;

export function ExerciseDurationIndicator({ minutes }: { minutes: number | null }) {
  const theme = useTheme();
  const maxRefMinutes = 120;
  const pct = minutes === null ? 0 : Math.min(100, Math.round((minutes / maxRefMinutes) * 100));

  return (
    <View
      style={styles.container}
      accessible
      accessibilityLabel={
        minutes === null
          ? 'Daily exercise: Not available'
          : `Daily exercise: approximately ${minutes} minutes per day`
      }
    >
      <View style={styles.header}>
        <AppText variant="bodySmall" color={(t) => t.colors.textPrimary}>
          Daily exercise
        </AppText>
        <AppText
          variant="heading4"
          style={styles.durationValue}
          color={(t) => (minutes === null ? t.colors.textMuted : t.colors.primary)}
        >
          {minutes === null ? 'Not available' : `${minutes} min / day`}
        </AppText>
      </View>

      <View style={[styles.durationTrack, { backgroundColor: theme.colors.surfaceSecondary }]}>
        <View
          style={[
            styles.durationFill,
            {
              width: `${pct}%`,
              backgroundColor: minutes === null ? theme.colors.border : theme.colors.accent,
            },
          ]}
        />
      </View>
      {minutes !== null ? (
        <AppText variant="caption" color={(t) => t.colors.textSecondary}>
          Estimated daily active movement (typical range 20–120 minutes).
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.space2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.space3,
  },
  segmentsRow: {
    flexDirection: 'row',
    gap: spacing.space1,
  },
  segment: {
    flex: 1,
    height: 8,
    borderRadius: radius.radiusFull,
  },
  durationValue: {
    fontSize: 15,
    lineHeight: 20,
  },
  durationTrack: {
    height: 10,
    borderRadius: radius.radiusFull,
    overflow: 'hidden',
  },
  durationFill: {
    height: '100%',
    borderRadius: radius.radiusFull,
  },
});
