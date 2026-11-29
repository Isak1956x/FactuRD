/**
 * Tipos del módulo Dashboard.
 *
 * Nota: Cuando se confirme el endpoint de estadísticas en Swagger,
 * alinear esta interfaz con los campos reales devueltos por la API.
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
