import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import React, { useCallback, useState } from 'react';
import {
  Linking,
  Pressable,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AppCard, EmptyState } from '@/components';
import { colors, spacing, typography, useTheme } from '@/theme';

import type { InvoiceLocation } from '../types';
import { formatCoordinates } from '../utils/invoiceFormatters';
import type { MapMarker } from '../utils/mapTiles';
import { ExpoInvoiceMap } from './ExpoInvoiceMap';
import { StaticTileMap } from './StaticTileMap';

interface InvoiceLocationMapProps {
  location?: InvoiceLocation | null;
  label?: string;
}

export function InvoiceLocationMap({
  location,
  label,
}: InvoiceLocationMapProps) {
  const { colors: themeColors } = useTheme();
  const [error, setError] = useState<string | null>(null);
  const latitude = location?.latitud;
  const longitude = location?.longitud;
  const mapMarker: MapMarker | null =
    typeof latitude === 'number' && typeof longitude === 'number'
      ? {
          id: 'invoice-location',
          latitude,
          longitude,
          label,
        }
      : null;

  const hasLocation =
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude);
  const hasAndroidMapsKey =
    Constants.expoConfig?.extra?.googleMapsAndroidEnabled === true;
  const useExpoMap = Platform.OS === 'ios' || (Platform.OS === 'android' && hasAndroidMapsKey);

  const handleOpenMap = useCallback(async () => {
    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      return;
    }

    const url = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`;

    try {
      setError(null);
      await Linking.openURL(url);
    } catch {
      setError('No se pudo abrir el mapa interactivo.');
    }
  }, [latitude, longitude]);

  if (!hasLocation) {
    return (
      <AppCard>
        <EmptyState
          iconName="location-outline"
          title="Sin ubicación registrada"
          description="Esta factura no incluye coordenadas GPS."
        />
      </AppCard>
    );
  }

  return (
    <AppCard padded={false} style={styles.card}>
      {useExpoMap && mapMarker ? (
        <ExpoInvoiceMap height={190} markers={[mapMarker]} />
      ) : (
        <StaticTileMap
          height={190}
          markers={mapMarker ? [mapMarker] : []}
        />
      )}

      <View style={styles.footer}>
        <View style={styles.coordinates}>
          <Ionicons
            name="navigate-outline"
            size={16}
            color={colors.primary}
          />
          <Text style={[styles.coordinatesText, { color: themeColors.muted }]} numberOfLines={1}>
            {formatCoordinates(latitude, longitude)}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Abrir mapa interactivo"
          onPress={() => void handleOpenMap()}
          style={({ pressed }) => [
            [
              styles.linkButton,
              { backgroundColor: themeColors.primarySoft },
            ],
            pressed && styles.pressed,
          ]}>
          <Text style={[styles.linkText, { color: themeColors.primary }]}>Abrir mapa</Text>
          <Ionicons
            name="open-outline"
            size={15}
            color={colors.primary}
          />
        </Pressable>
      </View>

      {error ? <Text style={[styles.error, { color: themeColors.danger }]}>{error}</Text> : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  coordinates: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 1,
  },
  coordinatesText: {
    ...typography.caption,
    color: colors.muted,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: spacing.sm,
    backgroundColor: colors.primarySoft,
  },
  linkText: {
    ...typography.label,
    color: colors.primary,
  },
  pressed: {
    opacity: 0.8,
  },
  error: {
    ...typography.caption,
    color: colors.danger,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
});
