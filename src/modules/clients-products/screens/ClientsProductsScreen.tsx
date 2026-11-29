import React from 'react';
import { StyleSheet } from 'react-native';

import { AppCard, AppHeader, EmptyState, Screen } from '@/components';
import { spacing } from '@/theme';

/**
 * Pantalla placeholder de Clientes y Productos (Integrante 3 · Rama: feature/clients-products).
 */
export function ClientsProductsScreen() {
  return (
    <Screen scrollable>
      <AppHeader
        title="Clientes y productos"
        subtitle="Catálogo comercial de FactuRD"
      />

      <AppCard style={styles.card}>
        <EmptyState
          iconName="people-outline"
          title="Módulo: Clientes y productos"
          description="Responsable: Integrante 3 (límite 4 dic). Aquí se implementarán el listado, registro, edición y eliminación (según API en Swagger) de clientes y productos."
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
