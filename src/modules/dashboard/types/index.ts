/**
 * Tipos del módulo Dashboard alineados con Swagger (/estadisticas y /facturas).
 */
export interface DashboardSummary {
  totalInvoices: number;
  issuedInvoices: number;
  pendingInvoices: number;
  totalBilledAmount: number;
  totalItbis: number;
  isDemoData: boolean;
  porEstado: Record<string, number>;
  porTipo: InvoiceTypeSummary[];
}

export interface InvoiceTypeSummary {
  tipo_ecf: string;
  nombre: string;
  cantidad: number;
  total: number;
  itbis: number;
}

export interface InvoiceTypeCatalogResponse {
  ok: boolean;
  items: {
    codigo: string;
    nombre: string;
  }[];
}

export interface RecentInvoicePreview {
  id: string;
  reference: string;
  clientName: string;
  total: number;
  statusLabel: string;
}

export interface EstadisticasApiResponse {
  ok: boolean;
  resumen: {
    facturas: number;
    total: number;
    itbis: number;
    promedio: number;
    factura_mayor: number;
    clientes: number;
    productos: number;
    borradores: number;
  };
  por_estado: Record<string, number>;
  por_tipo?: InvoiceTypeSummary[];
}

export interface FacturaApiItem {
  id: string | number;
  ecf?: string;
  numero_ecf?: string;
  tipo_ecf?: string;
  razon_social_receptor?: string;
  cliente_nombre?: string;
  total?: number;
  monto_total?: number;
  estado?: string;
  estado_dgii?: string;
}

export interface FacturasListApiResponse {
  ok: boolean;
  total: number;
  pagina: number;
  facturas: FacturaApiItem[];
}
