import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

/**
 * Guarda si el usuario está obligado a cambiar su clave
 * (cuando inicia sesión con una clave temporal, la API devuelve `debe_cambiar_clave: true`).
 *
 * Se guarda en SecureStore para que, aunque cierren la app, se le siga
 * pidiendo el cambio. Además avisa a las pantallas cuando el valor cambia.
 */
const STORAGE_KEY = 'facturd_debe_cambiar_clave';

let debeCambiar = false;
let cargado = false;
const suscriptores = new Set<() => void>();

function notificar() {
  suscriptores.forEach((callback) => callback());
}

async function leerDelTelefono(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  return (await SecureStore.getItemAsync(STORAGE_KEY)) === '1';
}

/** Lee el valor guardado una sola vez al abrir la app. */
export async function cargarBanderaCambioClave(): Promise<void> {
  if (cargado) return;
  try {
    debeCambiar = await leerDelTelefono();
  } catch {
    debeCambiar = false;
  }
  cargado = true;
  notificar();
}

export async function marcarDebeCambiarClave(valor: boolean): Promise<void> {
  debeCambiar = valor;
  cargado = true;
  if (Platform.OS !== 'web') {
    if (valor) {
      await SecureStore.setItemAsync(STORAGE_KEY, '1');
    } else {
      await SecureStore.deleteItemAsync(STORAGE_KEY);
    }
  }
  notificar();
}

function suscribir(callback: () => void) {
  suscriptores.add(callback);
  return () => {
    suscriptores.delete(callback);
  };
}

/** Hook: devuelve `{ cargado, debeCambiar }` y se actualiza solo. */
export function useBanderaCambioClave() {
  const valorCargado = useSyncExternalStore(suscribir, () => cargado);
  const valorDebeCambiar = useSyncExternalStore(suscribir, () => debeCambiar);
  return { cargado: valorCargado, debeCambiar: valorDebeCambiar };
}
