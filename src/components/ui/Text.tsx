import type { Theme } from '@/theme/theme.types';
import { useTheme } from '@/theme/ThemeProvider';
import { typography, type TypographyToken } from '@/theme/typography';
import React from 'react';
import { Text as RNText, type TextProps, type TextStyle } from 'react-native';

export interface AppTextProps extends Omit<TextProps, 'style'> {
  children: React.ReactNode;
  variant?: TypographyToken;
  color?: (theme: Theme) => string;
  style?: TextStyle | (TextStyle | undefined | false | null)[];
}

export function AppText({
  children,
  variant = 'body',
  color,
  style,
  allowFontScaling = true,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  return (
    <RNText
      allowFontScaling={allowFontScaling}
      style={[
        typography[variant],
        { color: color ? color(theme) : theme.colors.textPrimary },
        style,
      ]}
      {...rest}
    >
      {children}
    </RNText>
  );
}

export const Text = AppText;
