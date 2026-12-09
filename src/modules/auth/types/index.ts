/**
 * Tipos del módulo Cuenta y sesión.
 * Todos los campos fueron confirmados en Swagger (https://factura.ia3x.com/apix/docs/),
 * sección "Usuarios y sesión".
 */

/** Usuario tal como lo devuelve la API (schema `Usuario`). */
export interface Usuario {
  id: string;
  correo: string;
  nombre: string;
  apellido: string;
  matricula: string;
  creado: string;
  ultimo_login: string | null;
  foto_url: string | null;
}

/** Forma base de todas las respuestas de la API. */
export interface RespuestaBase {
  ok: boolean;
  mensaje?: string;
  error?: string;
  codigo?: string;
}

// ---------- POST /usuarios ----------
export interface RegistroRequest {
  correo: string;
  nombre: string;
  apellido: string;
  clave: string;
}

export interface RegistroResponse extends RespuestaBase {
  usuario?: Usuario;
}

// ---------- POST /auth/login ----------
export interface LoginRequest {
  correo: string;
  clave: string;
}

export interface LoginResponse extends RespuestaBase {
  token: string;
  expira?: string;
  debe_cambiar_clave?: boolean;
  usuario?: Usuario;
}

// ---------- POST /auth/reset ----------
export interface ResetRequest {
  correo: string;
}

export interface ResetResponse extends RespuestaBase {
  clave_temporal?: string;
}

// ---------- POST /auth/cambiar-clave ----------
export interface CambiarClaveRequest {
  /** No se exige si la sesión se abrió con una clave temporal. */
  actual?: string;
  nueva: string;
}

// ---------- POST /auth/logout ----------
export interface LogoutResponse extends RespuestaBase {
  cerrado?: string;
}

// ---------- GET /auth/me ----------
/** Swagger no detalla el cuerpo; se aceptan ambas formas por seguridad. */
export type PerfilResponse = RespuestaBase & Partial<Usuario> & { usuario?: Usuario };

export interface MiEmpresa {
  configurada: boolean;
  nombre: string;
  nombre_comercial?: string;
  direccion?: string;
  telefono?: string;
  correo?: string;
  sitio_web?: string;
  rnc_impreso?: string;
  logo_url?: string | null;
  usa_logo_por_defecto?: boolean;
  logo_por_defecto_url?: string;
  actualizado?: string | null;
  nota?: string | null;
}

export interface MiEmpresaResponse extends RespuestaBase {
  empresa: MiEmpresa;
}

export interface MiEmpresaCambios {
  nombre?: string;
  nombre_comercial?: string;
  direccion?: string;
  telefono?: string;
  correo?: string;
  sitio_web?: string;
}
