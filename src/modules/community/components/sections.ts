import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import { colors, spacing } from '@/theme';

import type { CommunitySection } from '../types';

type IconName = ComponentProps<typeof Ionicons>['name'];

export interface SectionPresentation {
  /** Etiqueta plural para chips y títulos. */
  label: string;
  /** Etiqueta singular para etiquetas de accesibilidad. */
  singular: string;
  icon: IconName;
  background: string;
  foreground: string;
}

/** Orden y fuente única de las secciones del módulo. */
export const COMMUNITY_SECTIONS = ['noticias', 'videos', 'foro'] as const;

/** Única fuente de etiqueta, icono y tono por sección. */
export const SECTION_PRESENTATION: Record<CommunitySection, SectionPresentation> = {
  noticias: {
    label: 'Noticias',
    singular: 'noticia',
    icon: 'newspaper-outline',
    background: colors.primarySoft,
    foreground: colors.primary,
  },
  videos: {
    label: 'Videos',
    singular: 'video',
    icon: 'videocam-outline',
    background: colors.accentSoft,
    foreground: colors.accent,
  },
  foro: {
    label: 'Foro',
    singular: 'pregunta del foro',
    icon: 'chatbubbles-outline',
    background: colors.warningSoft,
    foreground: colors.warning,
  },
};

/** Tamaños de icono por contexto; evita números sueltos en los componentes. */
export const SECTION_ICON_SIZES = {
  filter: 14,
  card: 20,
} as const;

/** Lado de la miniatura de la tarjeta. */
export const CARD_THUMB_SIZE = spacing.xl * 2;
