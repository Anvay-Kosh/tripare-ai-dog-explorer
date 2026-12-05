import { useTheme } from '@/theme/ThemeProvider';
import { typography } from '@/theme/typography';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { AppText } from './Text';

interface BrandMarkProps {
  compact?: boolean;
  monochrome?: boolean;
  size?: number;
}

export function BrandMark({ compact = false, monochrome = false, size = 34 }: BrandMarkProps) {
  const theme = useTheme();
  const badgeBg = monochrome ? theme.colors.textPrimary : theme.colors.primary;
  const earAndHead = monochrome ? theme.colors.surface : theme.colors.background;
  const accentCol = monochrome ? theme.colors.textPrimary : theme.colors.accent;

  return (
    <View
      style={styles.row}
      accessibilityRole="header"
      accessibilityLabel="Tripare Dog Breed Explorer"
    >
      <Svg width={size} height={size} viewBox="0 0 40 40">
        <Rect x={0} y={0} width={40} height={40} rx={11} fill={badgeBg} />
        <Path d="M10 17 L13.5 8.5 L18 14.5 Z" fill={earAndHead} />
        <Path d="M30 17 L26.5 8.5 L22 14.5 Z" fill={earAndHead} />
        <Rect x={11.5} y={13.5} width={17} height={17} rx={6.5} fill={earAndHead} />
        <Circle cx={16.5} cy={19} r={1.3} fill={badgeBg} />
        <Circle cx={23.5} cy={19} r={1.3} fill={badgeBg} />
        <Circle cx={20} cy={24} r={2.3} fill={accentCol} />
      </Svg>
      {!compact ? (
        <View style={styles.textCol}>
          <AppText variant="heading3" style={styles.wordmark}>
            Tripare
          </AppText>
          <AppText variant="overline" color={(t) => t.colors.textSecondary} style={styles.tagline}>
            Dog Breed Explorer
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  textCol: {
    justifyContent: 'center',
  },
  wordmark: {
    lineHeight: typography.heading3.lineHeight - 4,
  },
  tagline: {
    marginTop: 1,
  },
});
