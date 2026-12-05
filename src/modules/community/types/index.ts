/**
 * Tipos de presentación del módulo Comunidad y contenido (Integrante 7).
 *
 * Las secciones corresponden a los recursos reales de la API
 * (`/noticias`, `/videos`, `/foro/preguntas`), no a categorías inventadas.
 * Los tipos de la API viven en `./api`.
 */

export type CommunitySection = 'noticias' | 'videos' | 'foro';

/** Bloque de texto que se muestra al expandir un elemento (contenido o respuesta). */
export interface CommunityDetail {
  id: string;
  text: string;
  author?: string;
}

/** Elemento ya normalizado para la lista, sin importar de qué endpoint venga. */
export interface CommunityItem {
  id: string;
  section: CommunitySection;
  title: string;
  summary?: string;
  meta?: string;
  imageUrl?: string | null;
  /** Enlace externo para abrir el original (noticia o video). */
  url?: string;
  /** Contenido extendido que se revela al tocar la tarjeta. */
  details?: CommunityDetail[];
}
