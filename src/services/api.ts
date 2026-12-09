import { fetch as expoFetch } from 'expo/fetch';

import { env } from '@/config';
import type { ApiErrorCode, ApiErrorData, ApiRequestOptions, HttpMethod } from '@/types';
import { buildAuthHeader, getToken } from './auth';

type UnauthorizedListener = () => void | Promise<void>;

let onUnauthorizedListener: UnauthorizedListener | null = null;

/**
 * Permite registrar un callback global para responder a códigos HTTP 401
 * (por ejemplo, limpiar sesión y redirigir a Login desde AuthContext).
 */
export function setUnauthorizedListener(listener: UnauthorizedListener | null): void {
  onUnauthorizedListener = listener;
}

/**
 * Error estandarizado del cliente HTTP de FactuRD.
 */
export class ApiClientError extends Error implements ApiErrorData {
  status: number | null;
  code: ApiErrorCode;
  details?: unknown;
  retryAfterSeconds?: number;
  isNetworkError: boolean;
  isTimeout: boolean;

  constructor(data: ApiErrorData) {
    super(data.message);
    this.name = 'ApiClientError';
    this.status = data.status;
    this.code = data.code;
    this.details = data.details;
    this.retryAfterSeconds = data.retryAfterSeconds;
    this.isNetworkError = data.isNetworkError;
    this.isTimeout = data.isTimeout;
  }
}

export function isApiClientError(error: unknown): error is ApiClientError {
  return error instanceof ApiClientError;
}

function buildUrl(
  path: string,
  params?: ApiRequestOptions['params'],
  baseUrl: string = env.apiBaseUrl,
): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const fullUrl = path.startsWith('http://') || path.startsWith('https://')
    ? path
    : `${baseUrl}${cleanPath}`;

  if (!params) {
    return fullUrl;
  }

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });

  const queryString = searchParams.toString();
  if (!queryString) {
    return fullUrl;
  }

  return `${fullUrl}${fullUrl.includes('?') ? '&' : '?'}${queryString}`;
}

function parseRetryAfter(headerValue: string | null): number | undefined {
  if (!headerValue) {
    return undefined;
  }
  const asSeconds = Number(headerValue);
  if (Number.isFinite(asSeconds) && asSeconds >= 0) {
    return asSeconds;
  }
  return undefined;
}

function mapStatusToErrorCode(status: number): ApiErrorCode {
  if (status === 401) return 'UNAUTHORIZED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 422 || status === 400) return 'VALIDATION_ERROR';
  if (status === 429) return 'RATE_LIMITED';
  if (status >= 500) return 'SERVER_ERROR';
  return 'UNKNOWN_ERROR';
}

function getDefaultErrorMessage(status: number, retryAfterSeconds?: number): string {
  switch (status) {
    case 401:
      return 'Tu sesión no es válida o ha expirado. Inicia sesión nuevamente.';
    case 403:
      return 'No tienes permisos para realizar esta acción.';
    case 404:
      return 'No se encontró el recurso solicitado.';
    case 422:
      return 'Los datos enviados requieren revisión. Verifica los campos.';
    case 429:
      return retryAfterSeconds
        ? `Se alcanzó el límite de solicitudes. Espera ${retryAfterSeconds} segundos antes de intentar otra vez.`
        : 'Se alcanzó el límite de solicitudes de la API. Espera un momento antes de reintentar.';
    default:
      if (status >= 500) {
        return 'El servidor presentó un error interno. Intenta más tarde.';
      }
      return `Error en la solicitud (HTTP ${status}).`;
  }
}

function extractServerMessage(payload: unknown): string | undefined {
  if (!payload || typeof payload !== 'object') {
    return undefined;
  }
  const record = payload as Record<string, unknown>;
  const candidate = record.message ?? record.error ?? record.detail ?? record.mensaje;
  return typeof candidate === 'string' && candidate.trim().length > 0
    ? candidate.trim()
    : undefined;
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return null;
  }
  const contentType = response.headers.get('content-type') ?? '';
  const text = await response.text();
  if (!text) {
    return null;
  }
  if (contentType.includes('application/json')) {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

/**
 * Ejecuta una solicitud HTTP centralizada.
 * - No realiza reintentos automáticos (importante para emisiones de facturas y límites 429).
 * - Adjunta el token almacenado en Expo SecureStore cuando `requiresAuth` es true.
 */
async function request<TResponse = unknown, TBody = unknown>(
  method: HttpMethod,
  path: string,
  options: ApiRequestOptions<TBody> = {},
): Promise<TResponse> {
  const {
    headers = {},
    params,
    body,
    timeoutMs = env.apiTimeoutMs,
    requiresAuth = true,
    handleUnauthorized = true,
    signal,
  } = options;

  const url = buildUrl(path, params);
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const requestHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(!isFormData && body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...headers,
  };

  if (requiresAuth) {
    const token = await getToken();
    if (token) {
      Object.assign(requestHeaders, buildAuthHeader(token));
    }
  }

  const controller = new AbortController();
  let didTimeout = false;

  const timeoutId = setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => {
    controller.abort();
  };

  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw new ApiClientError({
        status: null,
        code: 'UNKNOWN_ERROR',
        message: 'La solicitud fue cancelada.',
        isNetworkError: false,
        isTimeout: false,
      });
    }
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const fetchRequest = isFormData ? expoFetch : fetch;
    const response = await fetchRequest(url, {
      method,
      headers: requestHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? (body as unknown as BodyInit)
            : JSON.stringify(body),
      signal: controller.signal,
    });

    const parsedBody =
      response.ok && options.responseType === 'arrayBuffer'
        ? await response.arrayBuffer()
        : await parseResponseBody(response);

    if (!response.ok) {
      const retryAfterSeconds = parseRetryAfter(response.headers.get('retry-after'));
      const serverMessage = extractServerMessage(parsedBody);
      const errorData: ApiErrorData = {
        status: response.status,
        code: mapStatusToErrorCode(response.status),
        message: serverMessage ?? getDefaultErrorMessage(response.status, retryAfterSeconds),
        details: parsedBody,
        retryAfterSeconds,
        isNetworkError: false,
        isTimeout: false,
      };

      if (response.status === 401 && handleUnauthorized && onUnauthorizedListener) {
        await onUnauthorizedListener();
      }

      throw new ApiClientError(errorData);
    }

    return parsedBody as TResponse;
  } catch (error) {
    if (isApiClientError(error)) {
      throw error;
    }

    if (didTimeout) {
      throw new ApiClientError({
        status: null,
        code: 'TIMEOUT',
        message: 'La solicitud tardó demasiado en responder. Verifica tu conexión e intenta de nuevo.',
        isNetworkError: false,
        isTimeout: true,
      });
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiClientError({
        status: null,
        code: 'UNKNOWN_ERROR',
        message: 'La solicitud fue cancelada.',
        isNetworkError: false,
        isTimeout: false,
      });
    }

    throw new ApiClientError({
      status: null,
      code: 'NETWORK_ERROR',
      message: 'No se pudo conectar con el servidor. Verifica tu conexión a internet.',
      details: error instanceof Error ? error.message : undefined,
      isNetworkError: true,
      isTimeout: false,
    });
  } finally {
    clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export const api = {
  baseUrl: env.apiBaseUrl,
  request,
  get: <TResponse = unknown>(path: string, options?: ApiRequestOptions<never>) =>
    request<TResponse>('GET', path, options),
  post: <TResponse = unknown, TBody = unknown>(
    path: string,
    body?: TBody,
    options?: Omit<ApiRequestOptions<TBody>, 'body'>,
  ) => request<TResponse, TBody>('POST', path, { ...options, body }),
  put: <TResponse = unknown, TBody = unknown>(
    path: string,
    body?: TBody,
    options?: Omit<ApiRequestOptions<TBody>, 'body'>,
  ) => request<TResponse, TBody>('PUT', path, { ...options, body }),
  patch: <TResponse = unknown, TBody = unknown>(
    path: string,
    body?: TBody,
    options?: Omit<ApiRequestOptions<TBody>, 'body'>,
  ) => request<TResponse, TBody>('PATCH', path, { ...options, body }),
  delete: <TResponse = unknown>(path: string, options?: ApiRequestOptions<never>) =>
    request<TResponse>('DELETE', path, options),
};
