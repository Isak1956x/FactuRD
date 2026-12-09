import { isApiClientError } from '@/services';

const FALLBACK_ERROR = 'No se pudo cargar el contenido. Intenta de nuevo.';

/** Único texto de error del módulo: lista, detalle y foro comparten criterio. */
export function toErrorMessage(error: unknown): string {
  if (!isApiClientError(error)) {
    return FALLBACK_ERROR;
  }

  if (error.code === 'UNAUTHORIZED') {
    return 'La API pide autenticación. Revisa la matrícula configurada o inicia sesión.';
  }

  return error.message;
}
