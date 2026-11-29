import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { env } from '@/config';
import type { AuthUserSummary } from '@/types';

const TOKEN_STORAGE_KEY = 'facturd_auth_token';
const USER_STORAGE_KEY = 'facturd_auth_user';

/**
 * Respaldo en memoria únicamente para Web, donde expo-secure-store no está disponible.
 * En iOS y Android siempre se utiliza Expo SecureStore.
 * Nunca se guardan contraseñas ni se registran tokens en consola.
 */
let webMemoryToken: string | null = null;
let webMemoryUserJson: string | null = null;

async function setSecureItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (key === TOKEN_STORAGE_KEY) {
      webMemoryToken = value;
    } else if (key === USER_STORAGE_KEY) {
      webMemoryUserJson = value;
    }
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getSecureItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    if (key === TOKEN_STORAGE_KEY) {
      return webMemoryToken;
    }
    if (key === USER_STORAGE_KEY) {
      return webMemoryUserJson;
    }
    return null;
  }
  return SecureStore.getItemAsync(key);
}

async function deleteSecureItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (key === TOKEN_STORAGE_KEY) {
      webMemoryToken = null;
    } else if (key === USER_STORAGE_KEY) {
      webMemoryUserJson = null;
    }
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

/**
 * Guarda el token de autenticación de forma segura usando Expo SecureStore.
 */
export async function saveToken(token: string): Promise<void> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    throw new Error('No se puede guardar un token vacío.');
  }
  await setSecureItem(TOKEN_STORAGE_KEY, cleanToken);
}

/**
 * Recupera el token almacenado en Expo SecureStore.
 */
export async function getToken(): Promise<string | null> {
  return getSecureItem(TOKEN_STORAGE_KEY);
}

/**
 * Elimina el token almacenado.
 */
export async function deleteToken(): Promise<void> {
  await deleteSecureItem(TOKEN_STORAGE_KEY);
}

/**
 * Establece la sesión actual (token y metadatos no sensibles del usuario).
 * Nunca almacenar contraseñas aquí.
 */
export async function setSession(token: string, user?: AuthUserSummary): Promise<void> {
  await saveToken(token);
  if (user) {
    await setSecureItem(USER_STORAGE_KEY, JSON.stringify(user));
  } else {
    await deleteSecureItem(USER_STORAGE_KEY);
  }
}

/**
 * Recupera la sesión almacenada si existe.
 */
export async function getStoredSession(): Promise<{
  token: string | null;
  user: AuthUserSummary | null;
}> {
  const [token, rawUser] = await Promise.all([
    getToken(),
    getSecureItem(USER_STORAGE_KEY),
  ]);

  if (!token) {
    return { token: null, user: null };
  }

  if (!rawUser) {
    return { token, user: null };
  }

  try {
    const parsedUser = JSON.parse(rawUser) as AuthUserSummary;
    return { token, user: parsedUser };
  } catch {
    return { token, user: null };
  }
}

/**
 * Limpia completamente la sesión local (token y metadatos de usuario).
 */
export async function clearSession(): Promise<void> {
  await Promise.all([
    deleteToken(),
    deleteSecureItem(USER_STORAGE_KEY),
  ]);
}

/**
 * Construye el encabezado Authorization según la configuración centralizada.
 *
 * IMPORTANTE (VERIFICAR en Swagger):
 * No asumir el formato del encabezado sin verificar la documentación oficial.
 * Ajusta `EXPO_PUBLIC_AUTH_HEADER_PREFIX` en `.env` (o `src/config/env.ts`)
 * si Swagger utiliza otro esquema o no utiliza prefijo.
 */
export function buildAuthHeader(token: string): Record<string, string> {
  const prefix = env.authHeaderPrefix;
  const headerValue = prefix ? `${prefix} ${token}` : token;
  return {
    Authorization: headerValue,
  };
}

/**
 * PUNTO DE CONTINUACIÓN PARA INTEGRANTE 2 (Cuenta y autenticación):
 * 1. Verificar en Swagger el endpoint de login, payload requerido y campo donde viene el token.
 * 2. Implementar la función `loginWithCredentials(...)` dentro de `src/modules/auth/services/`.
 * 3. Usar `api.post(..., { requiresAuth: false })` y guardar el token con `setSession(...)` o `useAuth().signIn(...)`.
 * 4. Nunca imprimir contraseñas ni tokens con `console.log`.
 */
