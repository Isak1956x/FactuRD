import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

import { SectionIcon } from './SectionIcon';
import { COMMUNITY_SECTIONS, SECTION_ICON_SIZES, SECTION_PRESENTATION } from './sections';
import type { CommunitySection } from '../types';

export interface SectionFilterProps {
  selected: CommunitySection;
  onSelect: (section: CommunitySection) => void;
}

export function SectionFilter({ selected, onSelect }: SectionFilterProps) {
  return (
    <View style={styles.row}>
      {COMMUNITY_SECTIONS.map((section) => {
        const presentation = SECTION_PRESENTATION[section];
        const isActive = section === selected;

        return (
          <Pressable
            key={section}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`Ver ${presentation.label}`}
            hitSlop={spacing.sm}
            onPress={() => onSelect(section)}
            style={({ pressed }) => [
              styles.chip,
              isActive && styles.chipActive,
              pressed && !isActive && styles.chipPressed,
            ]}>
            <View style={styles.chipContent}>
              <SectionIcon
                section={section}
                size={SECTION_ICON_SIZES.filter}
                color={isActive ? colors.white : presentation.foreground}
              />
              <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                {presentation.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipPressed: {
    opacity: 0.8,
  },
  chipContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  chipText: {
    ...typography.label,
    color: colors.navy,
  },
  chipTextActive: {
    color: colors.white,
  },
});
