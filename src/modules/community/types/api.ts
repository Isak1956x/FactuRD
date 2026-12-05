/**
 * Tipos de la API de Comunidad, alineados con OpenAPI 1.5.0.
 * Fuente: https://factura.ia3x.com/apix/docs/openapi.yaml
 *
 * Los GET aceptan matrícula o token; los POST exigen token de sesión.
 */

/** Convención global de la API: toda respuesta JSON trae `ok`. */
export interface ApiEnvelope {
  ok: boolean;
}

export interface NewsItem {
  id: number;
  titulo: string;
  descripcion: string;
  imagen: string | null;
  fecha: string;
  url: string;
}

export interface NewsListResponse extends ApiEnvelope {
  total: number;
  pagina: number;
  por_pagina?: number;
  noticias: NewsItem[];
}

/**
 * `GET /noticias/{id}` no publica schema en OpenAPI 1.5.0.
 * Verificado contra la API real: la noticia viene dentro de `noticia` y
 * agrega `contenido` en texto limpio.
 */
export interface NewsDetailItem extends NewsItem {
  contenido: string;
}

export interface NewsDetailResponse extends ApiEnvelope {
  noticia: NewsDetailItem;
}

export interface VideoItem {
  id: string;
  nombre: string;
  codigo_youtube: string;
  url: string;
  embed: string;
  miniatura: string;
}

export interface VideosResponse extends ApiEnvelope {
  videos: VideoItem[];
}

/**
 * Respuesta de `GET /foro/preguntas/{id}`.
 * `autor_foto_url` no aparece en el esquema `Pregunta` de OpenAPI 1.5.0,
 * pero la API real lo devuelve (verificado).
 */
export interface ForumAnswer {
  id: string;
  contenido: string;
  autor: string;
  autor_foto_url?: string | null;
  matricula: string;
  usuario_id: string;
  creado: string;
}

/** Esquema `Pregunta` de OpenAPI 1.5.0 (más `autor_foto_url` real). */
export interface ForumQuestion {
  id: string;
  titulo: string;
  contenido: string;
  autor: string;
  autor_foto_url?: string | null;
  matricula: string;
  usuario_id: string;
  total_respuestas: number;
  creado: string;
  respuestas?: ForumAnswer[];
}

export interface ForumQuestionsResponse extends ApiEnvelope {
  total: number;
  pagina: number;
  preguntas: ForumQuestion[];
}

export interface ForumQuestionResponse extends ApiEnvelope {
  pregunta: ForumQuestion;
}

export interface CreateForumQuestionBody {
  titulo: string;
  contenido: string;
}

export interface CreateForumAnswerBody {
  contenido: string;
}

/**
 * Las respuestas `201` de los POST no publican schema en OpenAPI 1.5.0.
 * Solo se garantiza la convención global `ok`; el resto queda sin tipar.
 */
export interface CreatedResourceResponse extends ApiEnvelope {
  [key: string]: unknown;
}
