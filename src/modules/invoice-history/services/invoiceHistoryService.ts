import { api, isApiClientError } from '@/services';

import type {
  InvoiceDetailResponse,
  InvoiceListResponse,
  InvoiceShareResponse,
  InvoiceStatusResponse,
} from '../types';

export interface FetchInvoicesParams {
  tipoEcf?: string;
  pagina?: number;
  porPagina?: number;
  signal?: AbortSignal;
}

export async function fetchInvoices({
  tipoEcf,
  pagina = 1,
  porPagina = 10,
  signal,
}: FetchInvoicesParams = {}): Promise<InvoiceListResponse> {
  return api.get<InvoiceListResponse>('/facturas', {
    params: {
      tipo_ecf: tipoEcf?.trim() || undefined,
      pagina,
      por_pagina: porPagina,
    },
    signal,
  });
}

export async function fetchInvoiceById(
  id: string,
  signal?: AbortSignal,
): Promise<InvoiceDetailResponse> {
  return api.get<InvoiceDetailResponse>(
    `/facturas/${encodeURIComponent(id)}`,
    { signal },
  );
}

export async function fetchInvoiceStatus(
  id: string,
  signal?: AbortSignal,
): Promise<InvoiceStatusResponse> {
  return api.get<InvoiceStatusResponse>(
    `/facturas/${encodeURIComponent(id)}/estado`,
    { signal },
  );
}

export async function createInvoiceShareLink(
  id: string,
  horas = 24,
): Promise<InvoiceShareResponse> {
  return api.post<InvoiceShareResponse>(
    `/facturas/${encodeURIComponent(id)}/compartir`,
    { horas },
  );
}

/**
 * Mensaje legible para los errores del módulo.
 * No reintenta automáticamente; el usuario decide cuándo volver a intentar.
 */
export function getInvoiceHistoryErrorMessage(error: unknown): string {
  if (!isApiClientError(error)) {
    return 'No se pudo completar la operación. Intenta de nuevo.';
  }

  switch (error.status) {
    case 401:
      return 'Tu sesión no es válida o expiró. Inicia sesión nuevamente.';
    case 404:
      return 'La factura no existe o no está disponible para tu usuario.';
    case 410:
      return 'El enlace compartido expiró. Genera uno nuevo.';
    case 429:
      return error.retryAfterSeconds
        ? `Se alcanzó el límite de solicitudes. Espera ${error.retryAfterSeconds} segundos antes de intentar otra vez.`
        : 'Se alcanzó el límite de solicitudes. Espera un momento antes de reintentar.';
    default:
      break;
  }

  if (error.isTimeout) {
    return 'La solicitud tardó demasiado. Verifica tu conexión e intenta de nuevo.';
  }

  if (error.isNetworkError) {
    return 'No se pudo conectar con el servidor. Verifica tu conexión a internet.';
  }

  return error.message || 'No se pudo completar la operación.';
}
