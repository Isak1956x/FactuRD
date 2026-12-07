import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography, useTheme } from '@/theme';
import { formatCurrencyDOP } from '@/utils';

import type { InvoiceItem } from '../types';

interface InvoiceItemsListProps {
  items?: InvoiceItem[];
}

function formatQuantity(value: number): string {
  if (!Number.isFinite(value)) {
    return '0';
  }
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

export function InvoiceItemsList({ items = [] }: InvoiceItemsListProps) {
  const { colors: themeColors } = useTheme();
  if (items.length === 0) {
    return (
      <Text style={[styles.empty, { color: themeColors.muted }]}>Esta factura no tiene ítems registrados.</Text>
    );
  }

  return (
    <View style={styles.list}>
      {items.map((item, index) => {
        const lineTotal =
          item.subtotal ?? item.cantidad * item.precio_unitario;
        const isLast = index === items.length - 1;

        return (
          <View
            key={`${item.linea ?? index}-${item.descripcion}`}
            style={[styles.item, !isLast && { borderBottomWidth: 1, borderBottomColor: themeColors.border }]}>
            <View style={styles.header}>
              <Text style={[styles.description, { color: themeColors.navy }]} numberOfLines={2}>
                {item.descripcion}
              </Text>
              <Text style={[styles.amount, { color: themeColors.text }]}>{formatCurrencyDOP(lineTotal)}</Text>
            </View>

            <Text style={[styles.meta, { color: themeColors.muted }]}>
              {formatQuantity(item.cantidad)} ×{' '}
              {formatCurrencyDOP(item.precio_unitario)} · ITBIS{' '}
              {item.tasa_itbis ?? 0}%
            </Text>

            {item.descuento && item.descuento > 0 ? (
              <Text style={[styles.meta, { color: themeColors.muted }]}>
                Descuento: {formatCurrencyDOP(item.descuento)}
              </Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 0,
  },
  item: {
    paddingVertical: spacing.sm,
    gap: 2,
  },
  itemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  description: {
    ...typography.bodyMedium,
    color: colors.navy,
    flex: 1,
  },
  amount: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  meta: {
    ...typography.caption,
    color: colors.muted,
  },
  empty: {
    ...typography.caption,
    color: colors.muted,
  },
});
