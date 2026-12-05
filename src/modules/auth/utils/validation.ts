import { isApiClientError } from '@/services';

import { CLAVE_MIN_LENGTH } from '../config';

const CORREO_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Devuelve el mensaje de error del campo, o `undefined` si está bien. */
export function validarCorreo(correo: string): string | undefined {
  const limpio = correo.trim();
  if (!limpio) return 'El correo es obligatorio.';
  if (!CORREO_REGEX.test(limpio)) return 'Escribe un correo válido (ej. ana@correo.com).';
  return undefined;
}

export function validarClave(clave: string, nombreCampo = 'La clave'): string | undefined {
  if (!clave) return `${nombreCampo} es obligatoria.`;
  if (clave.length < CLAVE_MIN_LENGTH) {
    return `${nombreCampo} debe tener al menos ${CLAVE_MIN_LENGTH} caracteres.`;
  }
  return undefined;
}

export function validarRequerido(valor: string, nombreCampo: string): string | undefined {
  return valor.trim() ? undefined : `${nombreCampo} es obligatorio.`;
}

export function validarConfirmacion(clave: string, confirmacion: string): string | undefined {
  if (!confirmacion) return 'Confirma la clave.';
  if (clave !== confirmacion) return 'Las claves no coinciden.';
  return undefined;
}

/** Normaliza el correo antes de enviarlo a la API. */
export function limpiarCorreo(correo: string): string {
  return correo.trim().toLowerCase();
}

/**
 * Convierte cualquier error en un mensaje claro para el usuario.
 * El cliente `api` ya trae el texto `error` que manda la API.
 */
export function mensajeDeError(error: unknown, contexto?: { status401?: string; status404?: string; status409?: string }): string {
  if (isApiClientError(error)) {
    if (error.status === 401 && contexto?.status401) return contexto.status401;
    if (error.status === 404 && contexto?.status404) return contexto.status404;
    if (error.status === 409 && contexto?.status409) return contexto.status409;
    return error.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return 'Ocurrió un error inesperado. Intenta de nuevo.';
}

/**
 * Si la API respondió 429 (demasiadas solicitudes), devuelve cuántos segundos hay
 * que esperar. Se lee `reintentar_en` del cuerpo o el header Retry-After.
 */
export function segundosDeEspera(error: unknown): number | null {
  if (!isApiClientError(error) || error.status !== 429) return null;
  const detalles = error.details as { reintentar_en?: unknown } | undefined;
  const delCuerpo = Number(detalles?.reintentar_en);
  if (Number.isFinite(delCuerpo) && delCuerpo > 0) return Math.ceil(delCuerpo);
  if (error.retryAfterSeconds && error.retryAfterSeconds > 0) return Math.ceil(error.retryAfterSeconds);
  return 60;
}
