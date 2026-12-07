/**
 * Servicio de emisión de facturas.
 * Responsable: Integrante 4.
 */

import { api } from "@/services";

import type {
  CreateInvoiceRequest,
  CreateInvoiceResponse,
  InvoiceDetailResponse,
  CalculateInvoiceRequest,
  CalculateInvoiceResponse,
} from "../types";

/**
 * Envía una factura al servidor.
 * Endpoint: POST /facturas.
 *
 * No realiza reintentos automáticos.
 */
export async function createInvoice(
  invoice: CreateInvoiceRequest,
): Promise<CreateInvoiceResponse> {
  return api.post<CreateInvoiceResponse>("/facturas", invoice);
}
/**
 * Consulta una factura por su identificador.
 * Endpoint: GET /facturas/{id}.
 */
export async function getInvoiceById(
  id: string,
): Promise<InvoiceDetailResponse> {
  return api.get<InvoiceDetailResponse>(`/facturas/${encodeURIComponent(id)}`);
}

export async function calculateInvoice(
  invoice: CalculateInvoiceRequest,
): Promise<CalculateInvoiceResponse> {
  return api.post<CalculateInvoiceResponse, CalculateInvoiceRequest>(
    "/facturas/calcular",
    invoice,
  );
}
