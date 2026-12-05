import { AUTH_API_PATHS } from '@/services/endpoints';

/**
 * Configuración propia del módulo de autenticación.
 *
 * Según el mandato del proyecto, ANTES del login se envía la matrícula del
 * capitán en el header `Authorization`. DESPUÉS del login se envía el token
 * (sin "Bearer"). La matrícula se lee de `.env` para no dejarla fija en el código.
 */
export const MATRICULA_CAPITAN = (process.env.EXPO_PUBLIC_MATRICULA ?? '').trim();

/** Rutas confirmadas en Swagger; se registran en el archivo central de endpoints. */
export const AUTH_ENDPOINTS = AUTH_API_PATHS;

/** La API exige claves de mínimo 6 caracteres. */
export const CLAVE_MIN_LENGTH = 6;
