/**
 * Tipos del módulo Historial de Facturas (Integrante 5).
 *
 * Basados en los esquemas `Factura`, `Adjunto` y las respuestas reales de
 * `GET /facturas`, `GET /facturas/{id}`, `GET /facturas/{id}/estado` y
 * `POST /facturas/{id}/compartir` de Swagger 1.5.0.
 */

export interface InvoiceReceptor {
  rnc?: string | null;
  razon_social?: string | null;
  direccion?: string | null;
}

export interface InvoiceLocation {
  latitud?: number | null;
  longitud?: number | null;
}

export interface InvoiceItem {
  linea?: number;
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
  descuento?: number;
  tasa_itbis?: number;
  itbis?: number;
  subtotal?: number;
  unidad_medida?: number;
  bien_servicio?: number;
}

export interface InvoiceAttachment {
  id: string;
  categoria?: 'recibo' | 'firma' | 'foto' | 'otro' | string;
  descripcion?: string;
  url: string;
  mime?: string;
  tamano?: number;
  ancho?: number;
  alto?: number;
  creado?: string;
}

export interface InvoiceRelatedNote {
  id: string;
  tipo_ecf?: string;
  ncf?: string;
  total?: number;
  estado_dgii?: string;
}

export interface InvoiceReference {
  factura_id?: string;
  ncf?: string;
  fecha?: string;
  codigo?: number;
  codigo_nombre?: string;
}

export interface InvoiceIssuer {
  rnc?: string;
  razon_social?: string;
}

export interface Invoice {
  id: string;
  uid?: string;
  tipo_ecf: string;
  tipo_nombre?: string;
  ncf: string;
  fecha_emision: string;
  receptor?: InvoiceReceptor | null;
  subtotal: number;
  total_itbis: number;
  total: number;
  estado_dgii: string;
  track_id?: string | null;
  mensaje_dgii?: string | null;
  ubicacion?: InvoiceLocation | null;
  qr_url?: string | null;
  referencia?: InvoiceReference | null;
  anulada?: boolean;
  saldo?: number | null;
  notas_relacionadas?: InvoiceRelatedNote[];
  adjuntos?: InvoiceAttachment[];
  pdf_url?: string | null;
  creado?: string;
  items?: InvoiceItem[];
  tipo_pago?: number;
  forma_pago?: number;
  notas?: string;
  emisor?: InvoiceIssuer | null;
}

export interface InvoiceListResponse {
  ok: boolean;
  total: number;
  pagina: number;
  facturas: Invoice[];
}

export interface InvoiceDetailResponse {
  ok: boolean;
  factura: Invoice;
}

export interface InvoiceStatusResponse {
  ok: boolean;
  id?: string;
  ncf?: string;
  track_id?: string | null;
  estado_dgii: string;
  nombre_estado?: string;
  cambio?: boolean;
  es_final: boolean;
  mensaje_dgii?: string | null;
  consultado_en?: string | null;
  sugerencia?: string | null;
}

export interface InvoiceShareResponse {
  ok: boolean;
  url: string;
  expira: string;
  horas?: number;
  whatsapp_url?: string;
  mailto_url?: string;
}

export interface InvoiceTypeOption {
  value: string;
  label: string;
  shortLabel: string;
}

/**
 * Tipos e-CF soportados por `GET /facturas` según Swagger.
 * El valor vacío representa "Todas".
 */
export const INVOICE_TYPE_OPTIONS: InvoiceTypeOption[] = [
  { value: '', label: 'Todas las facturas', shortLabel: 'Todas' },
  { value: '31', label: 'Factura de Crédito Fiscal', shortLabel: 'Crédito Fiscal' },
  { value: '32', label: 'Factura de Consumo', shortLabel: 'Consumo' },
  { value: '33', label: 'Nota de Débito', shortLabel: 'Nota Débito' },
  { value: '34', label: 'Nota de Crédito', shortLabel: 'Nota Crédito' },
  { value: '44', label: 'Régimen Especial', shortLabel: 'Rég. Especial' },
  { value: '45', label: 'Gubernamental', shortLabel: 'Gubernamental' },
];
