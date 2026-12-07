import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography, useTheme } from '@/theme';

interface AuthBrandProps {
  title: string;
  subtitle?: string;
  iconName?: React.ComponentProps<typeof Ionicons>['name'];
}

/** Encabezado con el ícono de FactuRD para las pantallas de acceso. */
export function AuthBrand({ title, subtitle, iconName = 'receipt-outline' }: AuthBrandProps) {
  const { colors: themeColors } = useTheme();
  return (
    <View style={styles.container}>
      <View style={[styles.logo, { backgroundColor: '#14213D' }]}>
        <Ionicons name={iconName} size={32} color="#FFFFFF" />
      </View>
      <Text style={[styles.appName, { color: themeColors.accent }]}>FactuRD</Text>
      <Text style={[styles.title, { color: themeColors.navy }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: themeColors.muted }]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  appName: {
    ...typography.label,
    color: colors.accent,
    letterSpacing: 1,
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.h1,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.subtitle,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});
