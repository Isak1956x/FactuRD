import { AppleMaps, GoogleMaps } from "expo-maps";
import React from "react";
import { Platform, StyleSheet, View } from "react-native";

import type { MapMarker } from "../utils/mapTiles";

interface ExpoInvoiceMapProps {
  markers: MapMarker[];
  height: number;
}

export function ExpoInvoiceMap({ markers, height }: ExpoInvoiceMapProps) {
  const validMarkers = markers.filter(
    (marker) =>
      Number.isFinite(marker.latitude) &&
      Number.isFinite(marker.longitude),
  );
  if (validMarkers.length === 0) return null;

  const center = validMarkers.reduce(
    (total, marker) => ({
      latitude: total.latitude + marker.latitude / validMarkers.length,
      longitude: total.longitude + marker.longitude / validMarkers.length,
    }),
    { latitude: 0, longitude: 0 },
  );
  const cameraPosition = {
    coordinates: center,
    zoom: validMarkers.length > 1 ? 12 : 16,
  };
  const style = [styles.map, { height }];

  if (Platform.OS === "ios") {
    return (
      <View style={[styles.container, { height }]}>
        <AppleMaps.View
          style={style}
          cameraPosition={cameraPosition}
          markers={validMarkers.map((marker) => ({
            id: marker.id,
            coordinates: {
              latitude: marker.latitude,
              longitude: marker.longitude,
            },
            title: marker.label,
            systemImage: "mappin",
          }))}
        />
      </View>
    );
  }

  if (Platform.OS === "android") {
    return (
      <View style={[styles.container, { height }]}>
        <GoogleMaps.View
          style={style}
          cameraPosition={cameraPosition}
          markers={validMarkers.map((marker) => ({
            id: marker.id,
            coordinates: {
              latitude: marker.latitude,
              longitude: marker.longitude,
            },
            title: marker.label,
            showCallout: true,
          }))}
        />
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
    borderRadius: 12,
  },
  map: {
    width: "100%",
  },
});
