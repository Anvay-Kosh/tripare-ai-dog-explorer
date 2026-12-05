import { Easing } from 'react-native-reanimated';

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
  easeIn: Easing.in(Easing.cubic),
  easeOut: Easing.out(Easing.cubic),
  easeInOut: Easing.inOut(Easing.cubic),
} as const;

export const springs = {
  responsiveSpring: {
    damping: 20,
    stiffness: 260,
    mass: 0.9,
  },
  gentleSpring: {
    damping: 24,
    stiffness: 180,
    mass: 1,
  },
} as const;

export const cardPress = {
  duration: duration.instant,
  pressedScale: 0.98,
} as const;

export const favoritePulse = {
  scale: 1.2,
  duration: duration.micro,
} as const;
