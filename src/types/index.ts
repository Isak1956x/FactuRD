/**
 * Tipos globales compartidos entre módulos.
 *
 * IMPORTANTE:
 * - No inventar propiedades de respuestas reales de la API sin confirmarlas en Swagger.
 * - Cada módulo debe mantener sus propios tipos específicos dentro de `src/modules/<modulo>/types/`.
 */

export type {
  ApiErrorCode,
  ApiErrorData,
  ApiErrorResponse,
  ApiRequestOptions,
  ApiResponseBase,
  HttpMethod,
  RateLimitErrorResponse,
} from './api';

export interface AuthUserSummary {
  id?: string | number;
  name?: string;
  email?: string;
}

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';
