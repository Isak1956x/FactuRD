import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

type NoticeVariant = 'info' | 'success' | 'warning';

interface NoticeBoxProps {
  message: string;
  variant?: NoticeVariant;
}

const VARIANTES: Record<
  NoticeVariant,
  { fondo: string; color: string; icono: React.ComponentProps<typeof Ionicons>['name'] }
> = {
  info: { fondo: colors.primarySoft, color: colors.primary, icono: 'information-circle' },
  success: { fondo: colors.successSoft, color: colors.success, icono: 'checkmark-circle' },
  warning: { fondo: colors.warningSoft, color: colors.warning, icono: 'warning' },
};

/** Mensaje informativo o de éxito (los errores usan `ErrorMessage` compartido). */
export function NoticeBox({ message, variant = 'info' }: NoticeBoxProps) {
  const v = VARIANTES[variant];
  return (
    <View accessibilityLiveRegion="polite" style={[styles.container, { backgroundColor: v.fondo }]}>
      <Ionicons name={v.icono} size={20} color={v.color} />
      <Text style={[styles.text, { color: v.color }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm + 4,
    borderRadius: radius.md,
  },
  text: {
    ...typography.caption,
    flex: 1,
  },
});
