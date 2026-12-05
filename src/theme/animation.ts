export const duration = {
  instant: 100,
  micro: 150,
  fast: 200,
  normal: 280,
  medium: 350,
  slow: 450,
  emphasis: 600,
} as const;

export const easing = {
  easeIn: 'ease-in',
  easeOut: 'ease-out',
  easeInOut: 'ease-in-out',
} as const;

export const cardPress = {
  duration: duration.instant,
  pressedScale: 0.98,
} as const;

export const favoritePulse = {
  scale: 1.25,
  duration: duration.micro,
} as const;
