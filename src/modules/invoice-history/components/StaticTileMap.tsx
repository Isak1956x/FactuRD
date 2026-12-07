import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';

import { colors, radius, spacing, typography, useTheme } from '@/theme';

import {
  buildTileGrid,
  getMarkerTilePosition,
  MAP_TILE_SIZE,
  type MapMarker,
} from '../utils/mapTiles';

interface StaticTileMapProps {
  markers: MapMarker[];
  height?: number;
  zoom?: number;
}

export function StaticTileMap({
  markers,
  height = 190,
  zoom,
}: StaticTileMapProps) {
  const { colors: themeColors } = useTheme();
  const [width, setWidth] = useState(0);
  const [failedTileKeys, setFailedTileKeys] = useState<Set<string>>(
    () => new Set(),
  );

  const validMarkers = useMemo(
    () =>
      markers.filter(
        (marker) =>
          Number.isFinite(marker.latitude) &&
          Number.isFinite(marker.longitude) &&
          marker.latitude >= -85.05112878 &&
          marker.latitude <= 85.05112878 &&
          marker.longitude >= -180 &&
          marker.longitude <= 180,
      ),
    [markers],
  );

  const resolvedZoom =
    zoom ?? (validMarkers.length > 1 ? 12 : 16);

  const center = useMemo(() => {
    if (validMarkers.length === 0) {
      return null;
    }

    const sum = validMarkers.reduce(
      (accumulator, marker) => ({
        latitude: accumulator.latitude + marker.latitude,
        longitude: accumulator.longitude + marker.longitude,
      }),
      { latitude: 0, longitude: 0 },
    );

    return {
      latitude: sum.latitude / validMarkers.length,
      longitude: sum.longitude / validMarkers.length,
    };
  }, [validMarkers]);

  const grid = useMemo(() => {
    if (!center) {
      return null;
    }

    return buildTileGrid(
      center.latitude,
      center.longitude,
      resolvedZoom,
      validMarkers.length > 1 ? 2 : 1,
    );
  }, [center, resolvedZoom, validMarkers.length]);

  const markerPositions = useMemo(
    () =>
      validMarkers.map((marker) => {
        const position = getMarkerTilePosition(
          marker.latitude,
          marker.longitude,
          resolvedZoom,
        );
        return {
          ...marker,
          tileX: position.x,
          tileY: position.y,
        };
      }),
    [validMarkers, resolvedZoom],
  );

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    if (nextWidth !== width) {
      setWidth(nextWidth);
    }
  };

  const markTileFailed = useCallback((tileKey: string) => {
    setFailedTileKeys((current) => {
      if (current.has(tileKey)) {
        return current;
      }

      const next = new Set(current);
      next.add(tileKey);
      return next;
    });
  }, []);

  if (!center || !grid || validMarkers.length === 0) {
    return (
      <View
        style={[
          styles.empty,
          {
            height,
            backgroundColor: themeColors.navySoft,
            borderColor: themeColors.border,
          },
        ]}>
        <Ionicons
          name="location-outline"
          size={26}
          color={themeColors.primary}
        />
        <Text style={[styles.emptyText, { color: themeColors.muted }]}>Sin ubicación registrada.</Text>
      </View>
    );
  }

  const showTileError =
    grid.tiles.length > 0 &&
    grid.tiles.every((tile) => failedTileKeys.has(tile.key));

  return (
    <View
      style={[
        styles.container,
        {
          height,
          backgroundColor: themeColors.navySoft,
          borderColor: themeColors.border,
        },
      ]}
      onLayout={handleLayout}>
      {width > 0 ? (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {grid.tiles.map((tile) => (
            <Image
              key={tile.key}
              source={{ uri: tile.url }}
              style={[
                styles.tile,
                {
                  left:
                    width / 2 +
                    (tile.x - grid.centerTileX) * MAP_TILE_SIZE,
                  top:
                    height / 2 +
                    (tile.y - grid.centerTileY) * MAP_TILE_SIZE,
                },
              ]}
              onError={() => markTileFailed(tile.key)}
            />
          ))}

          {markerPositions.map((marker) => (
            <View
              key={marker.id}
              style={[
                styles.marker,
                {
                  left:
                    width / 2 +
                    (marker.tileX - grid.centerTileX) * MAP_TILE_SIZE -
                    15,
                  top:
                    height / 2 +
                    (marker.tileY - grid.centerTileY) * MAP_TILE_SIZE -
                    30,
                },
              ]}>
              <Ionicons name="location" size={30} color={themeColors.danger} />
            </View>
          ))}
        </View>
      ) : null}

      {showTileError ? (
        <View style={[styles.overlay, { backgroundColor: themeColors.navySoft }]}>
          <Text style={[styles.overlayText, { color: themeColors.muted }]}>Mapa no disponible</Text>
        </View>
      ) : null}

      <View style={[styles.attribution, { backgroundColor: themeColors.white }]}>
        <Text style={[styles.attributionText, { color: themeColors.muted }]}>© OpenStreetMap · CARTO</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: colors.navySoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tile: {
    position: 'absolute',
    width: MAP_TILE_SIZE,
    height: MAP_TILE_SIZE,
  },
  marker: {
    position: 'absolute',
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attribution: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.xs,
    paddingVertical: 1,
    borderTopLeftRadius: radius.sm,
    opacity: 0.9,
  },
  attributionText: {
    ...typography.caption,
    fontSize: 10,
    color: colors.muted,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.navySoft,
  },
  overlayText: {
    ...typography.caption,
    color: colors.muted,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.navySoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyText: {
    ...typography.caption,
    color: colors.muted,
  },
});
