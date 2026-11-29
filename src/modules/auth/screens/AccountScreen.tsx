import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader, EmptyState, Screen } from '@/components';
import { useAuth } from '@/hooks';
import { navigateTo, ROUTES } from '@/navigation';
import { colors, spacing, typography } from '@/theme';

/**
 * Pantalla de Perfil y Cuenta (Integrante 2 · Rama: feature/auth).
 * Conectada a la base de autenticación para validar sesión y cierre de sesión.
 */
export function AccountScreen() {
  const { isAuthenticated, user, signOut } = useAuth();

  return (
    <Screen scrollable>
      <AppHeader
        title="Cuenta y perfil"
        subtitle="Módulo de autenticación y sesión"
        showBack
      />

      <AppCard style={styles.card}>
        <Text style={styles.sectionTitle}>Estado de sesión</Text>
        <Text style={styles.statusText}>
          {isAuthenticated
            ? `Sesión iniciada${user?.email ? ` (${user.email})` : ''}`
            : 'No hay una sesión activa en este dispositivo.'}
        </Text>

        <View style={styles.actions}>
          {isAuthenticated ? (
            <AppButton
              title="Cerrar sesión"
              variant="danger"
              onPress={() => void signOut()}
            />
          ) : (
            <AppButton
              title="Ir a inicio de sesión"
              onPress={() => navigateTo(ROUTES.LOGIN)}
            />
          )}
        </View>
      </AppCard>

      <AppCard style={styles.card}>
        <EmptyState
          iconName="shield-checkmark-outline"
          title="Módulo en preparación"
          description="Responsable: Integrante 2 (límite 4 dic). Aquí se integrará el perfil del usuario, cierre de sesión y protección de rutas tras verificar Swagger."
        />
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
  },
  statusText: {
    ...typography.body,
    color: colors.muted,
  },
  actions: {
    marginTop: spacing.sm,
  },
});
