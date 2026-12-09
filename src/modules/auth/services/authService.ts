import { api } from '@/services';
import type { ImagePickerAsset } from 'expo-image-picker';
import { appendImageAsset } from '@/services/imageUpload';

import { AUTH_ENDPOINTS, MATRICULA_CAPITAN } from '../config';
import type {
  CambiarClaveRequest,
  LoginRequest,
  LoginResponse,
  LogoutResponse,
  PerfilResponse,
  RegistroRequest,
  RegistroResponse,
  RespuestaBase,
  ResetResponse,
  Usuario,
  MiEmpresa,
  MiEmpresaCambios,
  MiEmpresaResponse,
} from '../types';

/**
 * Servicio del módulo de autenticación.
 * Todas las llamadas pasan por el cliente central `api` de `@/services`
 * (no se usa fetch directo, según la guía del equipo).
 */

/** Header con la matrícula, usado solo en las rutas que se llaman antes del login. */
function headerMatricula(): Record<string, string> {
  if (!MATRICULA_CAPITAN) {
    throw new Error(
      'Falta configurar la matrícula del capitán (EXPO_PUBLIC_MATRICULA en el archivo .env).',
    );
  }
  return { Authorization: MATRICULA_CAPITAN };
}

/** La API siempre responde con `ok`. Si viene en false, se muestra `error`. */
function verificarOk<T extends RespuestaBase>(respuesta: T): T {
  if (respuesta && respuesta.ok === false) {
    throw new Error(respuesta.error ?? 'La API no pudo completar la operación.');
  }
  return respuesta;
}

/** POST /usuarios — crea una cuenta nueva dentro de la matrícula del capitán. */
export async function registrarUsuario(datos: RegistroRequest): Promise<RegistroResponse> {
  const respuesta = await api.post<RegistroResponse, RegistroRequest>(
    AUTH_ENDPOINTS.REGISTER,
    datos,
    { requiresAuth: false, headers: headerMatricula() },
  );
  return verificarOk(respuesta);
}

/** POST /auth/login — devuelve el token de sesión. */
export async function iniciarSesion(datos: LoginRequest): Promise<LoginResponse> {
  const respuesta = await api.post<LoginResponse, LoginRequest>(
    AUTH_ENDPOINTS.LOGIN,
    datos,
    { requiresAuth: false, headers: headerMatricula() },
  );
  verificarOk(respuesta);
  if (!respuesta.token) {
    throw new Error('El servidor no devolvió un token de sesión.');
  }
  return respuesta;
}

/** POST /auth/reset — genera una clave temporal (1 hora, un solo uso). */
export async function recuperarClave(correo: string): Promise<ResetResponse> {
  const respuesta = await api.post<ResetResponse, { correo: string }>(
    AUTH_ENDPOINTS.RESET_PASSWORD,
    { correo },
    { requiresAuth: false, headers: headerMatricula() },
  );
  return verificarOk(respuesta);
}

/** POST /auth/cambiar-clave — requiere el token de sesión. */
export async function cambiarClave(datos: CambiarClaveRequest): Promise<RespuestaBase> {
  const respuesta = await api.post<RespuestaBase, CambiarClaveRequest>(
    AUTH_ENDPOINTS.CHANGE_PASSWORD,
    datos,
    { handleUnauthorized: datos.actual === undefined },
  );
  return verificarOk(respuesta);
}

/** POST /auth/logout — invalida el token en el servidor. */
export async function cerrarSesionApi(): Promise<LogoutResponse> {
  const respuesta = await api.post<LogoutResponse>(AUTH_ENDPOINTS.LOGOUT);
  return verificarOk(respuesta);
}

/** GET /auth/me — datos del usuario de la sesión actual. */
export async function obtenerPerfil(): Promise<Usuario> {
  const respuesta = verificarOk(await api.get<PerfilResponse>(AUTH_ENDPOINTS.ME));
  // Swagger no detalla si el usuario viene dentro de `usuario` o en la raíz.
  return (respuesta.usuario ?? respuesta) as Usuario;
}

export async function subirFotoPerfil(
  asset: ImagePickerAsset,
): Promise<RespuestaBase & { usuario?: Usuario }> {
  const form = new FormData();
  appendImageAsset(form, 'foto', asset, 'perfil.jpg');

  return verificarOk(
    await api.post<RespuestaBase & { usuario?: Usuario }>(
      '/auth/me/foto',
      form,
    ),
  );
}

export async function obtenerMiEmpresa(): Promise<MiEmpresa> {
  const response = await api.get<MiEmpresaResponse>('/empresa');
  verificarOk(response);
  return response.empresa;
}

export async function guardarMiEmpresa(
  cambios: MiEmpresaCambios,
): Promise<MiEmpresa> {
  const response = await api.put<MiEmpresaResponse, MiEmpresaCambios>(
    '/empresa',
    cambios,
  );
  verificarOk(response);
  return response.empresa;
}

export async function restablecerMiEmpresa(): Promise<RespuestaBase> {
  return verificarOk(await api.delete<RespuestaBase>('/empresa'));
}

export async function subirLogoEmpresa(asset: ImagePickerAsset): Promise<RespuestaBase & {
  logo_url?: string;
}> {
  const form = new FormData();
  appendImageAsset(form, 'logo', asset, 'logo.jpg');

  return verificarOk(
    await api.post<RespuestaBase & { logo_url?: string }>(
      '/empresa/logo',
      form,
    ),
  );
}

export async function quitarLogoEmpresa(): Promise<RespuestaBase> {
  return verificarOk(await api.delete<RespuestaBase>('/empresa/logo'));
}
