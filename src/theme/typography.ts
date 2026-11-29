import { Platform, type TextStyle } from 'react-native';

import { colors } from './tokens';

/**
 * Escala tipográfica centralizada de FactuRD.
 *
 * Nota: Si el equipo define una familia de fuente personalizada en Figma
 * (por ejemplo con expo-font), se actualiza únicamente aquí.
 */
export const fontFamilies = {
  sans: Platform.select({
    ios: 'System',
    android: 'Roboto',
    default: 'System',
  }),
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: 'monospace',
  }),
} as const;

export const typography: Record<
  'display' | 'h1' | 'h2' | 'h3' | 'subtitle' | 'body' | 'bodyMedium' | 'caption' | 'label' | 'button' | 'mono',
  TextStyle
> = {
  display: {
    fontFamily: fontFamilies.sans,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    color: colors.navy,
    letterSpacing: -0.4,
  },
  h1: {
    fontFamily: fontFamilies.sans,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
    color: colors.navy,
    letterSpacing: -0.3,
  },
  h2: {
    fontFamily: fontFamilies.sans,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    color: colors.navy,
  },
  h3: {
    fontFamily: fontFamilies.sans,
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '600',
    color: colors.navy,
  },
  subtitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
    color: colors.muted,
  },
  body: {
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
    color: colors.text,
  },
  bodyMedium: {
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.text,
  },
  caption: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
    color: colors.muted,
  },
  label: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.navy,
  },
  button: {
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  mono: {
    fontFamily: fontFamilies.mono,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: colors.text,
  },
};

export type TypographyVariant = keyof typeof typography;
