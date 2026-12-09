/**
 * Tipos compartidos de red y manejo de errores HTTP.
 */

export type ApiErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'RATE_LIMITED'
  | 'SERVER_ERROR'
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'UNKNOWN_ERROR';

export interface ApiErrorData {
  status: number | null;
  code: ApiErrorCode;
  message: string;
  details?: unknown;
  retryAfterSeconds?: number;
  isNetworkError: boolean;
  isTimeout: boolean;
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiResponseBase {
  ok: boolean;
  mensaje?: string;
  error?: string;
  codigo?: string;
}

export interface ApiErrorResponse {
  ok: false;
  error: string;
  codigo: string;
}

export interface RateLimitErrorResponse extends ApiErrorResponse {
  reintentar_en: number;
}

export interface ApiRequestOptions<TBody = unknown> {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean | undefined | null>;
  body?: TBody;
  timeoutMs?: number;
  /** Por defecto es true. Usar false en endpoints públicos como login. */
  requiresAuth?: boolean;
  /** Por defecto es true. Permite distinguir credenciales incorrectas de una sesión vencida. */
  handleUnauthorized?: boolean;
  /** Conserva respuestas binarias sin decodificarlas como texto. */
  responseType?: 'arrayBuffer';
  signal?: AbortSignal;
}
