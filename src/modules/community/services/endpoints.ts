/**
 * Rutas del módulo (Integrante 7), verificadas en Swagger (OpenAPI 1.5.0):
 * https://factura.ia3x.com/apix/docs/openapi.yaml
 * Única fuente: ninguna otra parte del módulo escribe rutas.
 */
export const COMMUNITY_ENDPOINTS = {
  news: '/noticias',
  newsDetail: (id: number) => `/noticias/${id}`,
  videos: '/videos',
  forumQuestions: '/foro/preguntas',
  forumQuestion: (id: string) => `/foro/preguntas/${id}`,
  forumAnswers: (id: string) => `/foro/preguntas/${id}/respuestas`,
} as const;
