/**
 * Utilidades para dibujar un mapa estático con tiles XYZ (sin WebView).
 * Proveedor: CARTO Light sobre datos de OpenStreetMap.
 */

export const MAP_TILE_SIZE = 256;
const MAX_LATITUDE = 85.05112878;
const CARTO_HOSTS = ['a', 'b', 'c'] as const;

export interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  label?: string;
}

export interface TileCoordinate {
  x: number;
  y: number;
}

export interface MapTile extends TileCoordinate {
  key: string;
  url: string;
}

export interface TileGrid {
  tiles: MapTile[];
  centerTileX: number;
  centerTileY: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function longitudeToTileX(longitude: number, zoom: number): number {
  const size = 2 ** zoom;
  return ((longitude + 180) / 360) * size;
}

export function latitudeToTileY(latitude: number, zoom: number): number {
  const size = 2 ** zoom;
  const clamped = clamp(latitude, -MAX_LATITUDE, MAX_LATITUDE);
  const radians = (clamped * Math.PI) / 180;
  return (
    ((1 -
      Math.log(Math.tan(radians) + 1 / Math.cos(radians)) / Math.PI) /
      2) *
    size
  );
}

export function wrapTileX(x: number, zoom: number): number {
  const size = 2 ** zoom;
  return ((x % size) + size) % size;
}

export function getTileUrl(x: number, y: number, zoom: number): string {
  const host = CARTO_HOSTS[Math.abs(x + y) % CARTO_HOSTS.length];
  return `https://${host}.basemaps.cartocdn.com/light_all/${zoom}/${x}/${y}.png`;
}

export function getMarkerTilePosition(
  latitude: number,
  longitude: number,
  zoom: number,
): TileCoordinate {
  return {
    x: longitudeToTileX(longitude, zoom),
    y: latitudeToTileY(latitude, zoom),
  };
}

export function buildTileGrid(
  centerLatitude: number,
  centerLongitude: number,
  zoom: number,
  radius = 1,
): TileGrid {
  const centerTileX = longitudeToTileX(centerLongitude, zoom);
  const centerTileY = latitudeToTileY(centerLatitude, zoom);
  const baseX = Math.floor(centerTileX);
  const baseY = Math.floor(centerTileY);
  const maxTile = 2 ** zoom - 1;
  const tiles: MapTile[] = [];

  for (let dx = -radius; dx <= radius; dx += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      const rawX = baseX + dx;
      const y = baseY + dy;

      if (y < 0 || y > maxTile) {
        continue;
      }

      const x = wrapTileX(rawX, zoom);
      tiles.push({
        x,
        y,
        key: `${zoom}-${x}-${y}`,
        url: getTileUrl(x, y, zoom),
      });
    }
  }

  return { tiles, centerTileX, centerTileY };
}
