import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppCard } from '@/components';
import { colors, spacing, typography, useTheme } from '@/theme';
import { formatCurrencyDOP } from '@/utils';

import type { Invoice } from '../types';
import {
  formatInvoiceDate,
  formatInvoiceType,
} from '../utils/invoiceFormatters';
import { InvoiceStatusBadge } from './InvoiceStatusBadge';

interface InvoiceCardProps {
  invoice: Invoice;
  onPress: () => void;
}

export function InvoiceCard({ invoice, onPress }: InvoiceCardProps) {
  const { colors: themeColors } = useTheme();
  const receptorName =
    invoice.receptor?.razon_social?.trim() || 'Consumidor final';
  const typeLabel = formatInvoiceType(invoice.tipo_ecf, invoice.tipo_nombre);
  const rnc = invoice.receptor?.rnc?.trim();

  return (
    <AppCard
      onPress={onPress}
      accessibilityLabel={`Factura ${invoice.ncf}, ${receptorName}, total ${formatCurrencyDOP(
        invoice.total,
      )}`}
      style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.identity}>
          <Text style={[styles.ncf, { color: themeColors.navy }]} numberOfLines={1}>
            {invoice.ncf}
          </Text>
          <Text style={[styles.type, { color: themeColors.muted }]} numberOfLines={1}>
            {typeLabel}
          </Text>
        </View>
        <InvoiceStatusBadge
          status={invoice.estado_dgii}
          anulada={invoice.anulada}
        />
      </View>

      <View>
        <Text style={[styles.receptor, { color: themeColors.text }]} numberOfLines={1}>
          {receptorName}
        </Text>
        {rnc ? (
          <Text style={[styles.rnc, { color: themeColors.muted }]} numberOfLines={1}>
            RNC {rnc}
          </Text>
        ) : null}
      </View>

      <View style={[styles.bottomRow, { borderTopColor: themeColors.border }]}>
        <View style={styles.dateRow}>
          <Ionicons
            name="calendar-outline"
            size={14}
            color={themeColors.muted}
          />
          <Text style={[styles.date, { color: themeColors.muted }]} numberOfLines={1}>
            {formatInvoiceDate(invoice.fecha_emision)}
          </Text>
        </View>

        <View style={styles.totalRow}>
          <Text style={[styles.total, { color: themeColors.navy }]}>{formatCurrencyDOP(invoice.total)}</Text>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={themeColors.muted}
          />
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  identity: {
    flex: 1,
    gap: 2,
  },
  ncf: {
    ...typography.mono,
    color: colors.navy,
    fontWeight: '600',
  },
  type: {
    ...typography.caption,
    color: colors.muted,
  },
  receptor: {
    ...typography.bodyMedium,
    color: colors.navy,
  },
  rnc: {
    ...typography.caption,
    color: colors.muted,
    marginTop: 2,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 1,
  },
  date: {
    ...typography.caption,
    color: colors.muted,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  total: {
    ...typography.h3,
    color: colors.navy,
  },
});
