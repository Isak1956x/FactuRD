import React from 'react';
import { StyleSheet } from 'react-native';

import { AppCard, AppHeader, EmptyState, Screen } from '@/components';
import { spacing } from '@/theme';

/**
 * Pantalla placeholder de Cámara y Notas (Integrante 6 · Rama: feature/camera-notes).
 */
export function CameraNotesScreen() {
  return (
    <Screen scrollable>
      <AppHeader
        title="Cámara y notas"
        subtitle="Capturas, adjuntos y apuntes"
        showBack
      />

      <AppCard style={styles.card}>
        <EmptyState
          iconName="camera-outline"
          title="Módulo: Cámara y notas"
          description="Responsable: Integrante 6 (límite 5 dic). Primer paso: confirmar en Swagger qué funciones respalda la API (multipart/form-data, máx. 6 MB, GPS) y cuáles serán locales."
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
