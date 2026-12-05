import { api } from '@/services';

import { COMMUNITY_MATRICULA } from '../config';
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

function authHeaders(): Record<string, string> {
  return COMMUNITY_MATRICULA ? { Authorization: COMMUNITY_MATRICULA } : {};
}

/** Permite cancelar la solicitud al desmontar la pantalla. */
export interface RequestOptions {
  signal?: AbortSignal;
}

type RequestParams = Record<string, string | number | undefined>;

/** Configuración única de cada solicitud: matrícula, parámetros y cancelación. */
function requestOptions({ signal }: RequestOptions = {}, params?: RequestParams) {
  return { params, headers: authHeaders(), signal };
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

export function listNews({ pagina, por_pagina, signal }: ListNewsParams = {}) {
  return api.get<NewsListResponse>(
    COMMUNITY_ENDPOINTS.news,
    requestOptions({ signal }, { pagina, por_pagina }),
  );
}

export function getNewsDetail(id: number, { signal }: RequestOptions = {}) {
  return api.get<NewsDetailResponse>(
    COMMUNITY_ENDPOINTS.newsDetail(id),
    requestOptions({ signal }),
  );
}

export function listVideos({ signal }: RequestOptions = {}) {
  return api.get<VideosResponse>(COMMUNITY_ENDPOINTS.videos, requestOptions({ signal }));
}

export function listForumQuestions({
  buscar,
  alcance,
  pagina,
  signal,
}: ListForumQuestionsParams = {}) {
  return api.get<ForumQuestionsResponse>(
    COMMUNITY_ENDPOINTS.forumQuestions,
    requestOptions({ signal }, { buscar, alcance, pagina }),
  );
}

export function getForumQuestion(id: string, { signal }: RequestOptions = {}) {
  return api.get<ForumQuestionResponse>(
    COMMUNITY_ENDPOINTS.forumQuestion(id),
    requestOptions({ signal }),
  );
}

/** Escritura del foro: exige token de sesión, la matrícula no alcanza. */
export function createForumQuestion(
  body: CreateForumQuestionBody,
  { signal }: RequestOptions = {},
) {
  return api.post<CreatedResourceResponse, CreateForumQuestionBody>(
    COMMUNITY_ENDPOINTS.forumQuestions,
    body,
    requestOptions({ signal }),
  );
}

export function createForumAnswer(
  questionId: string,
  body: CreateForumAnswerBody,
  { signal }: RequestOptions = {},
) {
  return api.post<CreatedResourceResponse, CreateForumAnswerBody>(
    COMMUNITY_ENDPOINTS.forumAnswers(questionId),
    body,
    requestOptions({ signal }),
  );
}
