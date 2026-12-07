import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography, useTheme } from '@/theme';

import { SectionIcon } from './SectionIcon';
import { COMMUNITY_SECTIONS, SECTION_ICON_SIZES, SECTION_PRESENTATION } from './sections';
import type { CommunitySection } from '../types';

export interface SectionFilterProps {
  selected: CommunitySection;
  onSelect: (section: CommunitySection) => void;
}

export function SectionFilter({ selected, onSelect }: SectionFilterProps) {
  const { colors: themeColors } = useTheme();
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
              { backgroundColor: themeColors.white, borderColor: themeColors.border },
              isActive && { backgroundColor: themeColors.primary, borderColor: themeColors.primary },
              pressed && !isActive && styles.chipPressed,
            ]}>
            <View style={styles.chipContent}>
              <SectionIcon
                section={section}
                size={SECTION_ICON_SIZES.filter}
                color={isActive ? '#FFFFFF' : presentation.foreground}
              />
              <Text
                style={[
                  styles.chipText,
                  { color: themeColors.navy },
                  isActive && styles.chipTextActive,
                ]}>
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
