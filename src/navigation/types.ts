import { router, type Href } from 'expo-router';

import { ROUTES, type AppRoutePath } from './routes';

export type MainTabName =
  | 'index'
  | 'clients-products'
  | 'invoices'
  | 'invoice-history'
  | 'community';

export type StackScreenName =
  | 'camera-notes'
  | 'account'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'change-password';

export interface ModuleRouteInfo {
  id: string;
  title: string;
  route: AppRoutePath;
  owner: string;
  branch: string;
}

export const MODULE_ROUTES: ModuleRouteInfo[] = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    route: ROUTES.DASHBOARD,
    owner: 'Capitán',
    branch: 'feature/base-dashboard',
  },
  {
    id: 'auth',
    title: 'Cuenta y autenticación',
    route: ROUTES.ACCOUNT,
    owner: 'Integrante 2',
    branch: 'feature/auth',
  },
  {
    id: 'clients-products',
    title: 'Clientes y productos',
    route: ROUTES.CLIENTS_PRODUCTS,
    owner: 'Integrante 3',
    branch: 'feature/clients-products',
  },
  {
    id: 'invoices',
    title: 'Emisión de facturas',
    route: ROUTES.INVOICES,
    owner: 'Integrante 4',
    branch: 'feature/invoices',
  },
  {
    id: 'invoice-history',
    title: 'Historial de facturas',
    route: ROUTES.INVOICE_HISTORY,
    owner: 'Integrante 5',
    branch: 'feature/invoice-history',
  },
  {
    id: 'camera-notes',
    title: 'Cámara y notas',
    route: ROUTES.CAMERA_NOTES,
    owner: 'Integrante 6',
    branch: 'feature/camera-notes',
  },
  {
    id: 'community',
    title: 'Comunidad y contenido',
    route: ROUTES.COMMUNITY,
    owner: 'Integrante 7',
    branch: 'feature/community',
  },
];

/**
 * Helper tipado para navegar usando las rutas centralizadas de `ROUTES`.
 */
export function navigateTo(route: AppRoutePath): void {
  router.push(route as Href);
}

/**
 * Helper para reemplazar la pantalla actual (útil en flujos de login / logout).
 */
export function replaceWith(route: AppRoutePath): void {
  router.replace(route as Href);
}
