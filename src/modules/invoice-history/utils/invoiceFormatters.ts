import { env } from '@/config';

import { INVOICE_TYPE_OPTIONS } from '../types';

const PAYMENT_TYPE_LABELS: Record<number, string> = {
  1: 'Contado',
  2: 'Crédito',
};

const PAYMENT_FORM_LABELS: Record<number, string> = {
  1: 'Efectivo',
  2: 'Cheque / transferencia',
  3: 'Tarjeta de débito',
  4: 'Tarjeta de crédito',
  5: 'Venta a crédito',
  6: 'Bonos',
  7: 'Permuta',
  8: 'Otra',
};

function parseDate(value?: string | null): Date | null {
  if (!value) {
    return null;
  }

  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T00:00:00`
    : value;
  const date = new Date(normalized);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatInvoiceDate(value?: string | null): string {
  const date = parseDate(value);
  if (!date) {
    return value?.trim() || '—';
  }

  try {
    return new Intl.DateTimeFormat('es-DO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString();
  }
}

export function formatInvoiceDateTime(value?: string | null): string {
  const date = parseDate(value);
  if (!date) {
    return value?.trim() || '—';
  }

  try {
    return new Intl.DateTimeFormat('es-DO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

export function formatInvoiceType(
  tipoEcf?: string | null,
  tipoNombre?: string | null,
): string {
  const name = tipoNombre?.trim();
  if (name) {
    return name;
  }

  const option = INVOICE_TYPE_OPTIONS.find((item) => item.value === tipoEcf);
  if (option && option.value) {
    return option.label;
  }

  return tipoEcf?.trim() ? `Tipo ${tipoEcf}` : 'Tipo no identificado';
}

export function formatPaymentType(value?: number | null): string {
  if (value === null || value === undefined) {
    return '—';
  }
  return PAYMENT_TYPE_LABELS[value] ?? String(value);
}

export function formatPaymentForm(value?: number | null): string {
  if (value === null || value === undefined) {
    return '—';
  }
  return PAYMENT_FORM_LABELS[value] ?? String(value);
}

export function formatCoordinates(
  latitude?: number | null,
  longitude?: number | null,
): string {
  if (
    latitude === null ||
    latitude === undefined ||
    longitude === null ||
    longitude === undefined ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    return 'Sin coordenadas';
  }

  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
}

/**
 * Resuelve URLs relativas devueltas por la API (por ejemplo `pdf_url`).
 */
export function resolveApiUrl(url?: string | null): string | null {
  const trimmed = url?.trim();
  if (!trimmed) {
    return null;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.startsWith('//')) {
    return `https:${trimmed}`;
  }

  return `${env.apiBaseUrl}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}
