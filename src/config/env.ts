/**
 * Configuración centralizada de entorno para FactuRD.
 *
 * Lee variables públicas EXPO_PUBLIC_* cuando existen y define valores
 * por defecto seguros (sin secretos).
 */

const DEFAULT_API_BASE_URL = 'https://factura.ia3x.com/apix';
const DEFAULT_API_TIMEOUT_MS = 15000;

function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

function parseTimeoutMs(rawValue: string | undefined): number {
  if (!rawValue) {
    return DEFAULT_API_TIMEOUT_MS;
  }
  const parsed = Number(rawValue);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_API_TIMEOUT_MS;
}

export const env = {
  /** URL base oficial de la API de facturación */
  apiBaseUrl: normalizeBaseUrl(
    process.env.EXPO_PUBLIC_API_BASE_URL ?? DEFAULT_API_BASE_URL,
  ),
  /** Tiempo máximo de espera por solicitud HTTP (ms) */
  apiTimeoutMs: parseTimeoutMs(process.env.EXPO_PUBLIC_API_TIMEOUT_MS),
  /**
   * Prefijo del encabezado Authorization.
   * VERIFICADO en Swagger y en el mandato: el token se envía directo, SIN "Bearer".
   * (Con "Bearer" la API responde 401 SESION_REQUERIDA.)
   */
  authHeaderPrefix: (process.env.EXPO_PUBLIC_AUTH_HEADER_PREFIX ?? '').trim(),
} as const;

/**
 * Valores comunicados informalmente en la guía del proyecto.
 * Todos están marcados como VERIFICAR hasta confirmarlos en Swagger y con el docente.
 */
export const API_LIMITS_TO_VERIFY = {
  generalCallsPerMinute: 120,
  emissionsPerMinute: 10,
  dailyEmissionsLimit: 200,
  statusPollIntervalMs: 3000,
  maxAttachmentBytes: 6 * 1024 * 1024,
} as const;
