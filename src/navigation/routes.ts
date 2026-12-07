/**
 * Rutas centralizadas de FactuRD (Expo Router).
 *
 * REGLA DEL EQUIPO:
 * - Usa estas constantes al navegar en lugar de escribir strings sueltos.
 * - Si un módulo necesita agregar una nueva pantalla secundaria (Stack),
 *   se crea en `src/modules/<modulo>/screens/`, se registra en `src/app/`
 *   y se agrega aquí su ruta en coordinación con el capitán.
 */
export const ROUTES = {
  /** Tab principal: Dashboard */
  DASHBOARD: '/',
  /** Tab: Clientes y productos */
  CLIENTS_PRODUCTS: '/clients-products',
  /** Tab: Emisión de facturas */
  INVOICES: '/invoices',
  /** Tab: Historial de facturas */
  INVOICE_HISTORY: '/invoice-history',
  /** Tab: Comunidad y contenido */
  COMMUNITY: '/community',
  /** Stack: Perfil y cuenta */
  ACCOUNT: '/account',
  /** Stack: Datos y logo de la empresa */
  COMPANY: '/company',
  /** Stack: Inicio de sesión */
  LOGIN: '/login',
  /** Stack: Registro de usuario (Auth) */
  REGISTER: '/register',
  /** Stack: Recuperar clave (Auth) */
  FORGOT_PASSWORD: '/forgot-password',
  /** Stack: Cambiar clave (Auth) */
  CHANGE_PASSWORD: '/change-password',
} as const;

export type AppRoutePath = (typeof ROUTES)[keyof typeof ROUTES];
