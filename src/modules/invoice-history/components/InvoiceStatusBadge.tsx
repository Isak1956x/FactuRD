import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { radius, spacing, typography, useTheme } from '@/theme';

import {
  getInvoiceStatusDisplay,
  type InvoiceStatusTone,
} from '../utils/invoiceStatus';

interface InvoiceStatusBadgeProps {
  status?: string | null;
  anulada?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function InvoiceStatusBadge({
  status,
  anulada,
  style,
}: InvoiceStatusBadgeProps) {
  const { colors: themeColors } = useTheme();
  const display = getInvoiceStatusDisplay(status, anulada);
  const palettes: Record<InvoiceStatusTone, { backgroundColor: string; color: string }> = {
    success: { backgroundColor: themeColors.successSoft, color: themeColors.success },
    warning: { backgroundColor: themeColors.warningSoft, color: themeColors.warning },
    danger: { backgroundColor: themeColors.dangerSoft, color: themeColors.danger },
    neutral: { backgroundColor: themeColors.navySoft, color: themeColors.muted },
  };
  const palette = palettes[display.tone];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.backgroundColor },
        style,
      ]}>
      <Text
        numberOfLines={1}
        style={[styles.text, { color: palette.color }]}>
        {display.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    alignSelf: 'flex-start',
  },
  text: {
    ...typography.caption,
    fontWeight: '700',
  },
});
