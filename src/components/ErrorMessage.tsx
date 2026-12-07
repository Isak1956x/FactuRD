import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing, typography, useTheme } from '@/theme';
import { AppButton } from './AppButton';

export interface ErrorMessageProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Componente reutilizable para mostrar mensajes de error de red, validación o API.
 */
export function ErrorMessage({
  title = 'Ocurrió un problema',
  message,
  onRetry,
  retryLabel = 'Reintentar',
  compact = false,
  style,
}: ErrorMessageProps) {
  const { colors: themeColors } = useTheme();
  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.container,
        { backgroundColor: themeColors.dangerSoft, borderColor: themeColors.danger },
        compact && styles.compact,
        style,
      ]}>
      <View style={styles.headerRow}>
        <Ionicons name="alert-circle" size={20} color={themeColors.danger} />
        <Text style={[styles.title, { color: themeColors.danger }]}>{title}</Text>
      </View>
      <Text style={[styles.message, { color: themeColors.text }]}>{message}</Text>
      {onRetry ? (
        <View style={styles.retryWrapper}>
          <AppButton
            title={retryLabel}
            variant="outline"
            fullWidth={false}
            onPress={onRetry}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  compact: {
    padding: spacing.sm + 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    ...typography.label,
    color: colors.danger,
  },
  message: {
    ...typography.caption,
    color: colors.text,
  },
  retryWrapper: {
    marginTop: spacing.xs,
    alignSelf: 'flex-start',
  },
});
