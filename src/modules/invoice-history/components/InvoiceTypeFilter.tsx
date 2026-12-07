import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors, radius, spacing, typography, useTheme } from '@/theme';

import { INVOICE_TYPE_OPTIONS } from '../types';

interface InvoiceTypeFilterProps {
  selectedType: string;
  onSelect: (value: string) => void;
}

export function InvoiceTypeFilter({
  selectedType,
  onSelect,
}: InvoiceTypeFilterProps) {
  const { colors: themeColors } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}>
      {INVOICE_TYPE_OPTIONS.map((option) => {
        const isSelected = selectedType === option.value;

        return (
          <Pressable
            key={option.value || 'todas'}
            accessibilityRole="button"
            accessibilityLabel={`Filtrar por ${option.label}`}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(option.value)}
            style={({ pressed }) => [
              styles.chip,
              { backgroundColor: themeColors.white, borderColor: themeColors.border },
              isSelected && { backgroundColor: themeColors.primary, borderColor: themeColors.primary },
              pressed && styles.pressed,
            ]}>
            <Text
              numberOfLines={1}
              style={[
                styles.chipText,
                { color: themeColors.text },
                isSelected && styles.chipTextSelected,
              ]}>
              {option.shortLabel}
            </Text>
          </Pressable>
        );
      })}
      <View style={styles.spacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    ...typography.label,
    color: colors.text,
  },
  chipTextSelected: {
    color: colors.white,
  },
  pressed: {
    opacity: 0.8,
  },
  spacer: {
    width: spacing.md,
  },
});
