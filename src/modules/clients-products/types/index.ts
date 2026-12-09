import type { ApiResponseBase } from '@/types';

/**
 * Tipos del módulo Clientes y Productos (Integrante 3 · Módulo II).
 * Endpoints: /clientes, /productos, /rnc/{rnc}
 */

export type BienServicioType = 1 | 2; // 1 = Bien (Producto), 2 = Servicio
export type TasaItbis = 0 | 16 | 18;

export interface Cliente {
  id: string;
  rnc: string;
  nombre: string;
  correo?: string | null;
  telefono?: string | null;
  direccion?: string | null;
  creado?: string;
}

export interface CreateClienteRequest {
  rnc: string;
  nombre: string;
  correo?: string;
  telefono?: string;
  direccion?: string;
}

export type UpdateClienteRequest = Partial<CreateClienteRequest>;

export interface ClientsListResponse extends ApiResponseBase {
  total?: number;
  pagina?: number;
  clientes: Cliente[];
}

export interface ClientDetailResponse extends ApiResponseBase {
  cliente: Cliente;
}

export interface Producto {
  id: string;
  codigo?: string | null;
  nombre: string;
  descripcion?: string | null;
  precio: number;
  precio_unitario?: number;
  tasa_itbis: TasaItbis | number;
  bien_servicio: BienServicioType;
  categoria?: string | null;
  imagen_url?: string | null;
  creado?: string;
}

export interface CreateProductoRequest {
  nombre: string;
  precio: number;
  tasa_itbis: TasaItbis;
  bien_servicio: BienServicioType;
  categoria?: string;
  imagen_url?: string;
  codigo?: string;
  descripcion?: string;
}

export type UpdateProductoRequest = Partial<CreateProductoRequest>;

export interface ProductsListResponse extends ApiResponseBase {
  total?: number;
  pagina?: number;
  productos: Producto[];
}

export interface ProductDetailResponse extends ApiResponseBase {
  producto: Producto;
}

export interface RncLookupResponse extends ApiResponseBase {
  rnc: string;
  nombre?: string;
  razon_social?: string;
  nombre_comercial?: string | null;
  estado?: string | null;
  actividad?: string | null;
}

/**
 * Borrador local de factura (Extra).
 * Permite guardar, retomar e imprimir como proforma antes de emitir a DGII.
 */
export interface InvoiceDraft {
  id: string;
  nombre?: string;
  tipo_ecf: '31' | '32' | '44' | '45';
  rnc_receptor?: string;
  razon_social_receptor?: string;
  items: {
    producto_id?: string;
    descripcion: string;
    cantidad: number;
    precio_unitario: number;
    tasa_itbis: number;
    bien_servicio?: BienServicioType;
  }[];
  updatedAt: string;
}
