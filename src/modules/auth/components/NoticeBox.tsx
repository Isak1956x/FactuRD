import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { radius, spacing, typography, useTheme } from '@/theme';

type NoticeVariant = 'info' | 'success' | 'warning';

interface NoticeBoxProps {
  message: string;
  variant?: NoticeVariant;
}

export function NoticeBox({ message, variant = 'info' }: NoticeBoxProps) {
  const { colors: themeColors } = useTheme();
  const v =
    variant === 'success'
      ? { fondo: themeColors.successSoft, color: themeColors.success, icono: 'checkmark-circle' as const }
      : variant === 'warning'
        ? { fondo: themeColors.warningSoft, color: themeColors.warning, icono: 'warning' as const }
        : { fondo: themeColors.primarySoft, color: themeColors.primary, icono: 'information-circle' as const };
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
