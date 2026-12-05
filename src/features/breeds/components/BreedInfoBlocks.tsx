import { AppText } from '@/components/ui/Text';
import type { Breed } from '@/domain/entities/types';
import { formatMeasurementRange } from '@/domain/services/breedClassification';
import { spacing } from '@/theme/spacing';
import { StyleSheet, View } from 'react-native';

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${label}: ${value}`}
    >
      <AppText variant="bodySmall" color={(t) => t.colors.textSecondary}>
        {label}
      </AppText>
      <AppText variant="bodySmall" style={styles.rowValue}>
        {value}
      </AppText>
    </View>
  );
}

export function BreedMeasurements({
  breed,
  groupName,
}: {
  breed: Breed;
  groupName: string | null;
}) {
  const m = breed.measurements;
  const rows: [string, string][] = [
    ['Life expectancy', formatMeasurementRange(m.lifeMin, m.lifeMax, 'years')],
    ['Male weight', formatMeasurementRange(m.maleWeightMin, m.maleWeightMax, 'kg')],
    ['Female weight', formatMeasurementRange(m.femaleWeightMin, m.femaleWeightMax, 'kg')],
    ['Male height', formatMeasurementRange(m.maleHeightMin, m.maleHeightMax, 'cm')],
    ['Female height', formatMeasurementRange(m.femaleHeightMin, m.femaleHeightMax, 'cm')],
    ['Breed group', groupName ?? 'Not available'],
    [
      'Hypoallergenic',
      breed.hypoallergenic === null ? 'Not available' : breed.hypoallergenic ? 'Yes' : 'No',
    ],
  ];

  return (
    <View style={styles.stack}>
      {rows.map(([label, value]) => (
        <InfoRow key={label} label={label} value={value} />
      ))}
    </View>
  );
}

export function BreedOrigin({ breed }: { breed: Breed }) {
  const rows: [string, string][] = [
    ['Country', breed.origin.country ?? 'Not available'],
    ['Region', breed.origin.region ?? 'Not available'],
    ['Era', breed.origin.era ?? 'Not available'],
  ];

  return (
    <View style={styles.stack}>
      {rows.map(([label, value]) => (
        <InfoRow key={label} label={label} value={value} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: spacing.space2,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.space3,
  },
  rowValue: {
    flex: 1,
    textAlign: 'right',
  },
});
