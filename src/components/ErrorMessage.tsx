import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';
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
  return (
    <View
      accessibilityRole="alert"
      style={[styles.container, compact && styles.compact, style]}>
      <View style={styles.headerRow}>
        <Ionicons name="alert-circle" size={20} color={colors.danger} />
        <Text style={styles.title}>{title}</Text>
      </View>
      <Text style={styles.message}>{message}</Text>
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
