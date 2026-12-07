import { api } from '@/services/api';
import type { ApiResponseBase } from '@/types';

import type {
  ClientDetailResponse,
  ClientsListResponse,
  CreateClienteRequest,
  CreateProductoRequest,
  ProductDetailResponse,
  ProductsListResponse,
  RncLookupResponse,
  UpdateClienteRequest,
  UpdateProductoRequest,
} from '../types';
import { normalizeRnc } from '../utils/validation';

export async function listClients(search?: string): Promise<ClientsListResponse> {
  const query = search?.trim();
  return api.get<ClientsListResponse>('/clientes', {
    params: query ? { q: query } : undefined,
  });
}

export async function createClient(
  payload: CreateClienteRequest,
): Promise<ClientDetailResponse> {
  return api.post<ClientDetailResponse, CreateClienteRequest>('/clientes', {
    ...payload,
    rnc: normalizeRnc(payload.rnc),
    nombre: payload.nombre.trim(),
  });
}

export async function updateClient(
  id: string,
  payload: UpdateClienteRequest,
): Promise<ClientDetailResponse> {
  return api.put<ClientDetailResponse, UpdateClienteRequest>(
    `/clientes/${id}`,
    payload.rnc ? { ...payload, rnc: normalizeRnc(payload.rnc) } : payload,
  );
}

export async function deleteClient(id: string): Promise<ApiResponseBase> {
  return api.delete<ApiResponseBase>(`/clientes/${id}`);
}

export async function lookupRnc(rnc: string): Promise<RncLookupResponse> {
  const clean = normalizeRnc(rnc);
  return api.get<RncLookupResponse>(`/rnc/${clean}`);
}

export async function listProducts(search?: string): Promise<ProductsListResponse> {
  const query = search?.trim();
  return api.get<ProductsListResponse>('/productos', {
    params: query ? { q: query } : undefined,
  });
}

export async function createProduct(
  payload: CreateProductoRequest,
): Promise<ProductDetailResponse> {
  return api.post<ProductDetailResponse, CreateProductoRequest>('/productos', {
    ...payload,
    nombre: payload.nombre.trim(),
  });
}

export async function updateProduct(
  id: string,
  payload: UpdateProductoRequest,
): Promise<ProductDetailResponse> {
  return api.put<ProductDetailResponse, UpdateProductoRequest>(
    `/productos/${id}`,
    payload,
  );
}

export async function deleteProduct(id: string): Promise<ApiResponseBase> {
  return api.delete<ApiResponseBase>(`/productos/${id}`);
}
