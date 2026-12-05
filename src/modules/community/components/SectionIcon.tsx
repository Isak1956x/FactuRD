import { Ionicons } from '@expo/vector-icons';
import React from 'react';

import { SECTION_PRESENTATION } from './sections';
import type { CommunitySection } from '../types';

export interface SectionIconProps {
  section: CommunitySection;
  size: number;
  color?: string;
}

export function SectionIcon({ section, size, color }: SectionIconProps) {
  const presentation = SECTION_PRESENTATION[section];

  return (
    <Ionicons
      name={presentation.icon}
      size={size}
      color={color ?? presentation.foreground}
    />
  );
}
