/**
 * Tipos del módulo Dashboard alineados con Swagger (/estadisticas y /facturas).
 */
export interface DashboardSummary {
  totalInvoices: number;
  issuedInvoices: number;
  pendingInvoices: number;
  totalBilledAmount: number;
  isDemoData: boolean;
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
