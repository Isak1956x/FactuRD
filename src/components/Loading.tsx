import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, spacing, typography, useTheme } from '@/theme';

export interface LoadingProps {
  message?: string;
  fullScreen?: boolean;
  size?: 'small' | 'large';
  style?: StyleProp<ViewStyle>;
}

/**
 * Indicador de carga reutilizable de FactuRD.
 */
export function Loading({
  message = 'Cargando...',
  fullScreen = false,
  size = 'large',
  style,
}: LoadingProps) {
  const { colors: themeColors } = useTheme();
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={message}
      style={[
        styles.container,
        fullScreen && [styles.fullScreen, { backgroundColor: themeColors.background }],
        style,
      ]}>
      <ActivityIndicator size={size} color={themeColors.primary} />
      {message ? <Text style={[styles.message, { color: themeColors.muted }]}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  fullScreen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  message: {
    ...typography.caption,
    color: colors.muted,
    textAlign: 'center',
  },
});
