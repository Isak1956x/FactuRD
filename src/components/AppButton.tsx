import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { colors, radius, spacing, typography, useTheme } from '@/theme';

export type AppButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger';

export interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

/**
 * Botón reutilizable del sistema de diseño de FactuRD.
 * Soporta variantes principal y secundaria, estado de carga y estado deshabilitado.
 */
export function AppButton({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  fullWidth = true,
  leftIcon,
  style,
  textStyle,
  accessibilityLabel,
}: AppButtonProps) {
  const { colors: themeColors } = useTheme();
  const isDisabled = disabled || loading;

  const spinnerColor =
    variant === 'secondary' || variant === 'outline' ? themeColors.primary : '#FFFFFF';
  const dynamicContainerStyle =
    variant === 'primary'
      ? { backgroundColor: themeColors.primary, borderColor: themeColors.primary }
      : variant === 'secondary'
        ? { backgroundColor: themeColors.primarySoft, borderColor: themeColors.primarySoft }
        : variant === 'outline'
          ? { backgroundColor: themeColors.white, borderColor: themeColors.borderStrong }
          : { backgroundColor: themeColors.danger, borderColor: themeColors.danger };
  const dynamicTextStyle =
    variant === 'secondary'
      ? { color: themeColors.primary }
      : variant === 'outline'
        ? { color: themeColors.navy }
        : { color: '#FFFFFF' };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        fullWidth && styles.fullWidth,
        variantStyles[variant],
        dynamicContainerStyle,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator size="small" color={spinnerColor} />
      ) : (
        <View style={styles.content}>
          {leftIcon ? <View style={styles.icon}>{leftIcon}</View> : null}
          <Text style={[styles.text, variantTextStyles[variant], dynamicTextStyle, textStyle]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: spacing.sm,
  },
  text: {
    ...typography.button,
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.85,
  },
});

const variantStyles: Record<AppButtonVariant, ViewStyle> = {
  primary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primarySoft,
  },
  outline: {
    backgroundColor: colors.white,
    borderColor: colors.borderStrong,
  },
  danger: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
  },
};

const variantTextStyles: Record<AppButtonVariant, TextStyle> = {
  primary: {
    color: colors.white,
  },
  secondary: {
    color: colors.primary,
  },
  outline: {
    color: colors.navy,
  },
  danger: {
    color: colors.white,
  },
};
