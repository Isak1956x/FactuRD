import { api } from '@/services';

import { COMMUNITY_ENDPOINTS } from './endpoints';
import type {
  CreateForumAnswerBody,
  CreateForumQuestionBody,
  CreatedResourceResponse,
  ForumQuestionResponse,
  ForumQuestionsResponse,
  NewsDetailResponse,
  NewsListResponse,
  VideosResponse,
} from '../types/api';

/**
 * Respaldo de autenticación: la API acepta la matrícula en el header
 * `Authorization` antes del login. Se reutiliza la misma variable de Auth
 * (`EXPO_PUBLIC_MATRICULA`), leída solo desde `.env` (ignorado por Git), nunca
 * escrita en el código.
 *
 * Si existe un token de sesión, `api` lo sobrescribe: el token gana.
 */
const MATRICULA = (process.env.EXPO_PUBLIC_MATRICULA ?? '').trim();

function authHeaders(): Record<string, string> {
  return MATRICULA ? { Authorization: MATRICULA } : {};
}

/** Opciones comunes: permite cancelar la solicitud al desmontar la pantalla. */
export interface RequestOptions {
  signal?: AbortSignal;
}

export interface ListNewsParams extends RequestOptions {
  pagina?: number;
  por_pagina?: number;
}

export interface ListForumQuestionsParams extends RequestOptions {
  buscar?: string;
  alcance?: 'todos' | 'matricula';
  pagina?: number;
}

/** GET /noticias — Auth: matrícula o token. */
export function listNews({ pagina, por_pagina, signal }: ListNewsParams = {}) {
  return api.get<NewsListResponse>(COMMUNITY_ENDPOINTS.news, {
    params: { pagina, por_pagina },
    headers: authHeaders(),
    signal,
  });
}

/**
 * GET /noticias/{id} — Auth: matrícula o token.
 * El schema no está publicado; ver `NewsDetailResponse`.
 */
export function getNewsDetail(id: number, { signal }: RequestOptions = {}) {
  return api.get<NewsDetailResponse>(COMMUNITY_ENDPOINTS.newsDetail(id), {
    headers: authHeaders(),
    signal,
  });
}

/** GET /videos — Auth: matrícula o token. */
export function listVideos({ signal }: RequestOptions = {}) {
  return api.get<VideosResponse>(COMMUNITY_ENDPOINTS.videos, {
    headers: authHeaders(),
    signal,
  });
}

/** GET /foro/preguntas — Auth: matrícula o token. */
export function listForumQuestions({
  buscar,
  alcance,
  pagina,
  signal,
}: ListForumQuestionsParams = {}) {
  return api.get<ForumQuestionsResponse>(COMMUNITY_ENDPOINTS.forumQuestions, {
    params: { buscar, alcance, pagina },
    headers: authHeaders(),
    signal,
  });
}

/** GET /foro/preguntas/{id} — Auth: matrícula o token. */
export function getForumQuestion(id: string, { signal }: RequestOptions = {}) {
  return api.get<ForumQuestionResponse>(COMMUNITY_ENDPOINTS.forumQuestion(id), {
    headers: authHeaders(),
    signal,
  });
}

/** POST /foro/preguntas — Auth: token de sesión (no matrícula). */
export function createForumQuestion(
  body: CreateForumQuestionBody,
  { signal }: RequestOptions = {},
) {
  return api.post<CreatedResourceResponse, CreateForumQuestionBody>(
    COMMUNITY_ENDPOINTS.forumQuestions,
    body,
    { headers: authHeaders(), signal },
  );
}

/** POST /foro/preguntas/{id}/respuestas — Auth: token de sesión (no matrícula). */
export function createForumAnswer(
  questionId: string,
  body: CreateForumAnswerBody,
  { signal }: RequestOptions = {},
) {
  return api.post<CreatedResourceResponse, CreateForumAnswerBody>(
    COMMUNITY_ENDPOINTS.forumAnswers(questionId),
    body,
    { headers: authHeaders(), signal },
  );
}
