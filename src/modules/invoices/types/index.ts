/**
 * Tipos del módulo de Emisión de Facturas.
 * Responsable: Integrante 4.
 */

export type InvoiceType = "31" | "32";

export interface InvoiceItemRequest {
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
  tasa_itbis: number;
  bien_servicio?: number;
}

interface BaseInvoiceRequest {
  latitud: number;
  longitud: number;
  items: InvoiceItemRequest[];
}

export interface CreditFiscalInvoiceRequest extends BaseInvoiceRequest {
  tipo_ecf: "31";
  rnc_receptor: string;
  razon_social_receptor: string;
}

export interface ConsumerInvoiceRequest extends BaseInvoiceRequest {
  tipo_ecf: "32";
  rnc_receptor?: string;
  razon_social_receptor?: string;
}

export type CreateInvoiceRequest =
  | CreditFiscalInvoiceRequest
  | ConsumerInvoiceRequest;

export interface CreatedInvoice {
  id: string;
  uid?: string;
  tipo_ecf: string;
  ncf: string;
  fecha_emision: string;
  subtotal: number;
  total_itbis: number;
  total: number;
  estado_dgii: string;
  track_id?: string | null;
  mensaje_dgii?: string | null;
  qr_url?: string | null;
}

export interface CreateInvoiceResponse {
  ok: boolean;
  factura: CreatedInvoice;
}

export interface InvoiceDetailResponse {
  ok: boolean;
  factura: CreatedInvoice;
}
