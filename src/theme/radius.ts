export const radius = {
  radiusXS: 6,
  radiusSM: 10,
  radiusMD: 14,
  radiusLG: 18,
  radiusXL: 24,
  radius2XL: 30,
  radiusFull: 999,
} as const;

export type Radius = typeof radius;
