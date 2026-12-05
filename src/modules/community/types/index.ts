/**
 * Tipos de presentación del módulo Comunidad y contenido.
 * Las secciones son los recursos reales de la API, no categorías inventadas.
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
  url?: string;
  details?: CommunityDetail[];
}

/** Lo mínimo para pedir el detalle de un elemento: sección e identificador. */
export type CommunityItemRef = Pick<CommunityItem, 'id' | 'section'>;

/** Borrador que produce el formulario del foro, sirva para pregunta o respuesta. */
export interface ForumDraft {
  /** Solo lo usan las preguntas nuevas. */
  titulo?: string;
  contenido: string;
}

