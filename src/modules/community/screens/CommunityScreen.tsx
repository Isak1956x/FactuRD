import React from 'react';
import { StyleSheet } from 'react-native';

import { AppCard, AppHeader, EmptyState, Screen } from '@/components';
import { spacing } from '@/theme';

/**
 * Pantalla placeholder de Comunidad y Contenido (Integrante 7 · Rama: feature/community).
 */
export function CommunityScreen() {
  return (
    <Screen scrollable>
      <AppHeader
        title="Comunidad y contenido"
        subtitle="Noticias, publicaciones y recursos"
      />

      <AppCard style={styles.card}>
        <EmptyState
          iconName="newspaper-outline"
          title="Módulo: Comunidad y contenido"
          description="Responsable: Integrante 7 (límite 5 dic). Implementar listado de contenido, detalle y multimedia únicamente dentro del alcance confirmado con el capitán y la API."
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
