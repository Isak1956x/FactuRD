import React from 'react';
import { StyleSheet } from 'react-native';

import { AppCard, AppHeader, EmptyState, Screen } from '@/components';
import { spacing } from '@/theme';

/**
 * Pantalla placeholder de Historial de Facturas (Integrante 5 · Rama: feature/invoice-history).
 */
export function InvoiceHistoryScreen() {
  return (
    <Screen scrollable>
      <AppHeader
        title="Historial de facturas"
        subtitle="Consulta y estado de comprobantes"
      />

      <AppCard style={styles.card}>
        <EmptyState
          iconName="time-outline"
          title="Módulo: Historial de facturas"
          description="Responsable: Integrante 5 (límite 5 dic). Aquí se mostrará el listado, filtros (si la API los soporta), detalle y estados reales (éxito, advertencia, error) de cada factura."
        />
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.md,
  },
});
