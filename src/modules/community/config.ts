/**
 * La API exige `Authorization` desde la primera llamada, antes del login.
 * Si hay token de sesión, el cliente HTTP lo envía en ese mismo header y
 * reemplaza a la matrícula. Expo resuelve la variable al compilar.
 */
export const COMMUNITY_MATRICULA = (process.env.EXPO_PUBLIC_MATRICULA ?? '').trim();

/** Noticias por carga; la API publica 50 en total. */
export const NEWS_PAGE_SIZE = 20;
