import { Ionicons } from '@expo/vector-icons';
import { Stack, Tabs } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Platform } from 'react-native';

import { AuthProvider } from '@/hooks';
// Import directo del hook (no del index del módulo) para evitar un ciclo
// navigation -> auth screens -> navigation.
import { useSessionGuard } from '@/modules/auth/hooks/useSessionGuard';
import { colors, useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();

/**
 * Navegador raíz de FactuRD (Stack + AuthProvider).
 * Utilizado directamente desde `src/app/_layout.tsx`.
 */
export function RootNavigator() {
  const { isDark } = useTheme();
  return (
    <AuthProvider>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <RootStack />
    </AuthProvider>
  );
}

/**
 * Stack con rutas protegidas (Stack.Protected de Expo Router).
 * - Sin sesión: solo login, registro y recuperar clave.
 * - Con clave temporal: solo cambiar clave (obligatorio).
 * - Con sesión: toda la app.
 * Si el token expira (401), AuthContext borra la sesión y el Stack vuelve solo al login.
 */
function RootStack() {
  const { colors: themeColors } = useTheme();
  const { estaListo, conSesion, debeCambiarClave } = useSessionGuard();

  useEffect(() => {
    if (estaListo) {
      void SplashScreen.hideAsync();
    }
  }, [estaListo]);

  // Mientras se lee la sesión guardada en el teléfono se mantiene el splash.
  if (!estaListo) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: themeColors.background },
        animation: 'slide_from_right',
      }}>
      <Stack.Protected guard={conSesion && !debeCambiarClave}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="account" options={{ headerShown: false }} />
        <Stack.Screen name="company" options={{ headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={conSesion}>
        <Stack.Screen
          name="change-password"
          options={{ headerShown: false, gestureEnabled: !debeCambiarClave }}
        />
      </Stack.Protected>

      <Stack.Protected guard={!conSesion}>
        <Stack.Screen name="login" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="register" options={{ headerShown: false }} />
        <Stack.Screen name="forgot-password" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

function renderTabIcon(activeIcon: IoniconName, inactiveIcon: IoniconName) {
  return function TabIcon({
    color,
    size,
    focused,
  }: {
    color: unknown;
    size: number;
    focused: boolean;
  }) {
    const iconColor =
      typeof color === 'string'
        ? color
        : focused
          ? colors.primary
          : colors.muted;

    return (
      <Ionicons
        name={focused ? activeIcon : inactiveIcon}
        size={size}
        color={iconColor}
      />
    );
  };
}

/**
 * Navegador de pestañas principales de FactuRD.
 * Utilizado directamente desde `src/app/(tabs)/_layout.tsx`.
 */
export function TabsNavigator() {
  const { colors: themeColors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: themeColors.primary,
        tabBarInactiveTintColor: themeColors.muted,
        tabBarStyle: {
          backgroundColor: themeColors.white,
          borderTopColor: themeColors.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 84 : 64,
          paddingTop: 6,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: renderTabIcon('home', 'home-outline'),
        }}
      />
      <Tabs.Screen
        name="clients-products"
        options={{
          title: 'Catálogo',
          tabBarIcon: renderTabIcon('people', 'people-outline'),
        }}
      />
      <Tabs.Screen
        name="invoices"
        options={{
          title: 'Emitir',
          tabBarIcon: renderTabIcon('receipt', 'receipt-outline'),
        }}
      />
      <Tabs.Screen
        name="invoice-history"
        options={{
          title: 'Historial',
          tabBarIcon: renderTabIcon('time', 'time-outline'),
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          title: 'Comunidad',
          tabBarIcon: renderTabIcon('newspaper', 'newspaper-outline'),
        }}
      />
    </Tabs>
  );
}
