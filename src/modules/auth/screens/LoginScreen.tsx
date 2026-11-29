import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { AppButton, AppCard, AppHeader, EmptyState, Screen } from '@/components';
import { colors, spacing, typography } from '@/theme';
import { router } from 'expo-router';

/**
 * Pantalla placeholder de Inicio de Sesión (Integrante 2 · Rama: feature/auth).
 *
 * PENDIENTE PARA INTEGRANTE 2:
 * - Confirmar endpoint y campos de login en Swagger.
 * - Construir formulario usando `AppInput` y `AppButton`.
 * - Guardar el token recibido usando `useAuth().signIn(token, user)`.
 * - No imprimir contraseñas ni tokens en consola.
 */
export function LoginScreen() {
  return (
    <Screen scrollable>
      <AppHeader
        title="Iniciar sesión"
        subtitle="Acceso a FactuRD"
        showBack
      />

      <AppCard style={styles.card}>
        <EmptyState
          iconName="lock-closed-outline"
          title="Login pendiente de implementación"
          description="Responsable: Integrante 2 (feature/auth). Conectar con el endpoint de autenticación confirmado en Swagger usando src/services/api.ts y Expo SecureStore."
        />
        <Text style={styles.note}>
          El almacenamiento seguro del token y la limpieza automática ante errores 401 ya están configurados en src/services/auth.ts y src/hooks/AuthContext.tsx.
        </Text>
        <AppButton
          title="Volver"
          variant="secondary"
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            }
          }}
        />
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
  note: {
    ...typography.caption,
    color: colors.muted,
    textAlign: 'center',
  },
});
