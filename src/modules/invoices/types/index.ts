/**
 * Tipos del módulo de Emisión de Facturas.
 * Responsable: Integrante 4.
 */

export type InvoiceType = "31" | "32" | "44" | "45";

export interface InvoiceItemRequest {
  descripcion?: string;
  cantidad: number;
  precio_unitario?: number;
  tasa_itbis?: number;
  bien_servicio?: number;
  producto_id?: string;
}

interface BaseInvoiceRequest {
  latitud: number;
  longitud: number;
  cliente_id?: string;
  items: InvoiceItemRequest[];
}

export interface CreditFiscalInvoiceRequest extends BaseInvoiceRequest {
  tipo_ecf: "31";
  rnc_receptor?: string;
  razon_social_receptor?: string;
}

export interface ConsumerInvoiceRequest extends BaseInvoiceRequest {
  tipo_ecf: "32";
  rnc_receptor?: string;
  razon_social_receptor?: string;
}

export interface SpecialInvoiceRequest extends BaseInvoiceRequest {
  tipo_ecf: "44" | "45";
  rnc_receptor?: string;
  razon_social_receptor?: string;
}

export type CreateInvoiceRequest =
  | CreditFiscalInvoiceRequest
  | ConsumerInvoiceRequest
  | SpecialInvoiceRequest;

export interface CalculateInvoiceRequest {
  tipo_ecf: InvoiceType;
  cliente_id?: string;
  rnc_receptor?: string;
  items: InvoiceItemRequest[];
}

export interface InvoiceCalculation {
  subtotal: number;
  total_itbis: number;
  total: number;
  valida_para_emitir?: boolean;
  avisos?: string[];
}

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

export interface CalculateInvoiceResponse {
  ok: boolean;
  calculo: InvoiceCalculation;
}

export interface InvoiceDetailResponse {
  ok: boolean;
  factura: CreatedInvoice;
}
