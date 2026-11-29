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
 * Estado de verificación de endpoints por módulo.
 * Ninguna ruta se asume sin confirmación previa en Swagger.
 */
export const ENDPOINT_VERIFICATION_STATUS = {
  auth: {
    verified: false,
    owner: 'Integrante 2 - Cuenta y autenticación',
    notes: 'VERIFICAR en Swagger: ruta de login, logout/perfil si aplica y formato del encabezado Authorization.',
  },
  dashboard: {
    verified: false,
    owner: 'Capitán - Dashboard',
    notes: 'VERIFICAR en Swagger: estadísticas disponibles y listado resumido de facturas recientes.',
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
