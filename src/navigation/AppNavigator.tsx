import { Ionicons } from '@expo/vector-icons';
import { Stack, Tabs } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Platform } from 'react-native';

import { AuthProvider } from '@/hooks';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();

/**
 * Navegador raíz de FactuRD (Stack + AuthProvider).
 * Utilizado directamente desde `src/app/_layout.tsx`.
 */
export function RootNavigator() {
  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="camera-notes" options={{ headerShown: false }} />
        <Stack.Screen name="account" options={{ headerShown: false }} />
        <Stack.Screen
          name="login"
          options={{
            headerShown: false,
            presentation: 'modal',
          }}
        />
      </Stack>
    </AuthProvider>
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
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.border,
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
