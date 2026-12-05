import { getForumQuestion, getNewsDetail, listForumQuestions, listNews, listVideos } from './communityApi';
import type { CommunityDetail, CommunityItem, CommunitySection } from '../types';
import type { ForumQuestion, NewsItem, VideoItem } from '../types/api';

/** Noticias por carga; la API publica 50 en total. */
const NEWS_PAGE_SIZE = 20;

/** Fecha legible sin depender de Intl (Hermes puede no traerlo). */
function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
}

function toNewsItem(news: NewsItem): CommunityItem {
  return {
    id: String(news.id),
    section: 'noticias',
    title: news.titulo,
    summary: news.descripcion,
    meta: formatDate(news.fecha),
    imageUrl: news.imagen,
    url: news.url,
  };
}

function toVideoItem(video: VideoItem): CommunityItem {
  return {
    id: video.id,
    section: 'videos',
    title: video.nombre,
    meta: 'Video de YouTube',
    imageUrl: video.miniatura,
    url: video.url,
  };
}

function toForumItem(question: ForumQuestion): CommunityItem {
  const answers = question.total_respuestas;
  const label = answers === 1 ? 'respuesta' : 'respuestas';

  return {
    id: question.id,
    section: 'foro',
    title: question.titulo,
    summary: question.contenido,
    meta: `${answers} ${label} · ${question.autor} · ${formatDate(question.creado)}`,
  };
}

/** Carga la lista de una sección desde su endpoint real. */
export function loadSection(
  section: CommunitySection,
  { signal }: { signal?: AbortSignal } = {},
): Promise<CommunityItem[]> {
  switch (section) {
    case 'noticias':
      return listNews({ por_pagina: NEWS_PAGE_SIZE, signal }).then((response) =>
        response.noticias.map(toNewsItem),
      );
    case 'videos':
      return listVideos({ signal }).then((response) =>
        response.videos.map(toVideoItem),
      );
    case 'foro':
      return listForumQuestions({ alcance: 'todos', signal }).then((response) =>
        response.preguntas.map(toForumItem),
      );
  }
}

/** Carga el contenido extendido solo cuando el usuario abre un elemento. */
export function loadItemDetails(item: CommunityItem): Promise<CommunityDetail[]> {
  if (item.section === 'noticias') {
    return getNewsDetail(Number(item.id)).then((response) =>
      response.noticia.contenido
        ? [{ id: `${item.id}-contenido`, text: response.noticia.contenido }]
        : [],
    );
  }

  if (item.section === 'foro') {
    return getForumQuestion(item.id).then((response) => {
      const answers = response.pregunta.respuestas ?? [];

      if (answers.length === 0) {
        return [
          {
            id: `${item.id}-sin-respuestas`,
            text: 'Esta pregunta todavía no tiene respuestas.',
          },
        ];
      }

      return answers.map((answer) => ({
        id: answer.id,
        text: answer.contenido,
        author: answer.autor,
      }));
    });
  }

  return Promise.resolve([]);
}
