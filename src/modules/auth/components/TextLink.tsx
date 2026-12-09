import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography, useTheme } from '@/theme';

interface TextLinkProps {
  /** Texto normal antes del enlace (opcional). */
  prefix?: string;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

/** Enlace de texto simple, ej. "¿No tienes cuenta? Regístrate". */
export function TextLink({ prefix, label, onPress, disabled = false }: TextLinkProps) {
  const { colors: themeColors } = useTheme();
  return (
    <View style={styles.row}>
      {prefix ? <Text style={[styles.prefix, { color: themeColors.muted }]}>{prefix} </Text> : null}
      <Pressable
        accessibilityRole="link"
        disabled={disabled}
        hitSlop={8}
        onPress={onPress}
        style={({ pressed }) => [pressed && styles.pressed, disabled && styles.disabled]}>
        <Text style={[styles.link, { color: themeColors.primary }]}>{label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingVertical: spacing.xs,
  },
  prefix: {
    ...typography.body,
    color: colors.muted,
  },
  link: {
    ...typography.bodyMedium,
    color: colors.primary,
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.5,
  },
});
