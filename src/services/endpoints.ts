/**
 * Registro centralizado de endpoints de la API de FactuRD.
 *
 * REGLA DE ORO (Guía del Proyecto):
 * - No inventar rutas, métodos ni campos.
 * - Antes de usar cualquier endpoint, el integrante responsable debe confirmarlo
 *   en Swagger (https://factura.ia3x.com/apix) y coordinar su registro aquí o en su módulo.
 */

export const API_DOCS_REFERENCE = 'https://factura.ia3x.com/apix';

/**
 * Endpoints de Cuenta y sesión (Integrante 2), confirmados en Swagger.
 * Antes del login: `Authorization: <matrícula>`. Después: `Authorization: <token>` (sin "Bearer").
 */
export const AUTH_API_PATHS = {
  REGISTER: '/usuarios', // POST · auth: matrícula
  LOGIN: '/auth/login', // POST · auth: matrícula
  RESET_PASSWORD: '/auth/reset', // POST · auth: matrícula
  CHANGE_PASSWORD: '/auth/cambiar-clave', // POST · auth: token
  LOGOUT: '/auth/logout', // POST · auth: token
  ME: '/auth/me', // GET · auth: token
} as const;

/**
 * Endpoints de Dashboard (Capitán), confirmados en Swagger.
 * Auth: `Authorization: <token>` (sin "Bearer").
 */
export const DASHBOARD_API_PATHS = {
  STATISTICS: '/estadisticas', // GET · auth: token
  INVOICES: '/facturas', // GET · auth: token (?pagina=1&por_pagina=5)
} as const;

/**
 * Estado de verificación de endpoints por módulo.
 * Ninguna ruta se asume sin confirmación previa en Swagger.
 */
export const ENDPOINT_VERIFICATION_STATUS = {
  auth: {
    verified: true,
    owner: 'Integrante 2 - Cuenta y autenticación',
    notes: 'Verificado en Swagger: /usuarios, /auth/login, /auth/reset, /auth/cambiar-clave, /auth/logout y /auth/me. Authorization sin "Bearer".',
  },
  dashboard: {
    verified: true,
    owner: 'Capitán - Dashboard',
    notes: 'Verificado en Swagger: GET /estadisticas y GET /facturas.',
  },
  clientsProducts: {
    verified: false,
    owner: 'Integrante 3 - Clientes y productos',
    notes: 'VERIFICAR en Swagger: rutas CRUD de clientes y productos, campos requeridos y eliminación.',
  },
  invoices: {
    verified: false,
    owner: 'Integrante 4 - Emisión de facturas',
    notes: 'VERIFICAR en Swagger: emisión, cálculo de impuestos, consulta de estado (es_final) y límites.',
  },
  invoiceHistory: {
    verified: false,
    owner: 'Integrante 5 - Historial de facturas',
    notes: 'VERIFICAR en Swagger: listado, detalle por comprobante, filtros y estados reales.',
  },
  cameraNotes: {
    verified: false,
    owner: 'Integrante 6 - Cámara y notas',
    notes: 'VERIFICAR en Swagger: soporte multipart/form-data, tamaño máx. (6 MB), GPS y alcance local/API.',
  },
  community: {
    verified: false,
    owner: 'Integrante 7 - Comunidad y contenido',
    notes: 'VERIFICAR en Swagger: endpoints de noticias, publicaciones o alcance definido.',
  },
} as const;
