import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

import {
  getInvoiceStatusDisplay,
  type InvoiceStatusTone,
} from '../utils/invoiceStatus';

interface InvoiceStatusBadgeProps {
  status?: string | null;
  anulada?: boolean;
  style?: StyleProp<ViewStyle>;
}

const TONE_STYLES: Record<
  InvoiceStatusTone,
  { backgroundColor: string; color: string }
> = {
  success: {
    backgroundColor: colors.successSoft,
    color: colors.success,
  },
  warning: {
    backgroundColor: colors.warningSoft,
    color: colors.warning,
  },
  danger: {
    backgroundColor: colors.dangerSoft,
    color: colors.danger,
  },
  neutral: {
    backgroundColor: colors.navySoft,
    color: colors.muted,
  },
};

export function InvoiceStatusBadge({
  status,
  anulada,
  style,
}: InvoiceStatusBadgeProps) {
  const display = getInvoiceStatusDisplay(status, anulada);
  const palette = TONE_STYLES[display.tone];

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
