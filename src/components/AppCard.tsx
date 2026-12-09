import React from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, radius, shadows, spacing, useTheme } from '@/theme';

export type AppCardVariant = 'default' | 'outlined' | 'navy' | 'soft';

export interface AppCardProps {
  children: React.ReactNode;
  variant?: AppCardVariant;
  padded?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/**
 * Contenedor visual reutilizable de FactuRD.
 * Garantiza bordes redondeados, sombras sutiles y espaciado uniforme en todos los módulos.
 */
export function AppCard({
  children,
  variant = 'default',
  padded = true,
  onPress,
  style,
  accessibilityLabel,
}: AppCardProps) {
  const { colors: themeColors } = useTheme();
  const dynamicVariantStyle =
    variant === 'navy'
      ? { backgroundColor: themeColors.navy, borderColor: themeColors.navy }
      : variant === 'soft'
        ? { backgroundColor: themeColors.primarySoft, borderColor: themeColors.border }
        : variant === 'outlined'
          ? { backgroundColor: themeColors.white, borderColor: themeColors.borderStrong }
          : { backgroundColor: themeColors.white, borderColor: themeColors.border };

  const cardStyles = [
    styles.base,
    padded && styles.padded,
    variantStyles[variant],
    dynamicVariantStyle,
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [
          ...cardStyles,
          pressed && styles.pressed,
        ]}>
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyles}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    borderWidth: 1,
  },
  padded: {
    padding: spacing.md,
  },
  pressed: {
    opacity: 0.9,
  },
});

const variantStyles: Record<AppCardVariant, ViewStyle> = {
  default: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    ...shadows.card,
  },
  outlined: {
    backgroundColor: colors.white,
    borderColor: colors.borderStrong,
  },
  navy: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
    ...shadows.card,
  },
  soft: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.border,
  },
};
