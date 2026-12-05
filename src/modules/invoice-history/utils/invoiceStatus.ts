/**
 * Presentación de los estados DGII del historial de facturas.
 */

export type InvoiceStatusTone = 'success' | 'warning' | 'danger' | 'neutral';

export interface InvoiceStatusDisplay {
  label: string;
  tone: InvoiceStatusTone;
}

const STATUS_DISPLAY: Record<string, InvoiceStatusDisplay> = {
  enviado: {
    label: 'Enviado a DGII',
    tone: 'warning',
  },
  aceptado: {
    label: 'Aceptado',
    tone: 'success',
  },
  aceptado_obs: {
    label: 'Aceptado con observaciones',
    tone: 'warning',
  },
  rechazado: {
    label: 'Rechazado',
    tone: 'danger',
  },
};

/**
 * Traduce el estado crudo de la API a una etiqueta y un tono visual.
 * La anulación es un booleano aparte en `Factura`, por eso se evalúa primero.
 */
export function getInvoiceStatusDisplay(
  status: string | null | undefined,
  anulada?: boolean,
): InvoiceStatusDisplay {
  if (anulada) {
    return { label: 'Anulada', tone: 'neutral' };
  }

  const normalized = (status ?? '').trim().toLowerCase();
  if (STATUS_DISPLAY[normalized]) {
    return STATUS_DISPLAY[normalized];
  }

  if (!normalized) {
    return { label: 'Sin estado', tone: 'neutral' };
  }

  const readable = normalized
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

  return { label: readable, tone: 'neutral' };
}
