import React from 'react';
import { StyleSheet } from 'react-native';

import { AppCard, AppHeader, EmptyState, Screen } from '@/components';
import { spacing } from '@/theme';

/**
 * Pantalla placeholder de Emisión de Facturas (Integrante 4 · Rama: feature/invoices).
 */
export function InvoicesScreen() {
  return (
    <Screen scrollable>
      <AppHeader
        title="Emisión de facturas"
        subtitle="Creación y envío de comprobantes"
      />

      <AppCard style={styles.card}>
        <EmptyState
          iconName="receipt-outline"
          title="Módulo: Emisión de facturas"
          description="Responsable: Integrante 4 (límite 5 dic). Aquí se implementará la selección de cliente y productos, cálculo de totales, emisión sin reintentos automáticos y consulta de estado tras verificar Swagger."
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
