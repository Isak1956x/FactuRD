import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppCard } from '@/components';
import { colors, radius, spacing, typography, useTheme } from '@/theme';

interface StatCardProps {
  label: string;
  value: string;
  iconName: React.ComponentProps<typeof Ionicons>['name'];
  tone?: 'primary' | 'success' | 'warning' | 'accent';
}

export function StatCard({
  label,
  value,
  iconName,
  tone = 'primary',
}: StatCardProps) {
  const { colors: themeColors } = useTheme();
  const palette =
    tone === 'success'
      ? { iconColor: themeColors.success, bgColor: themeColors.successSoft }
      : tone === 'warning'
        ? { iconColor: themeColors.warning, bgColor: themeColors.warningSoft }
        : tone === 'accent'
          ? { iconColor: themeColors.accent, bgColor: themeColors.accentSoft }
          : { iconColor: themeColors.primary, bgColor: themeColors.primarySoft };

  return (
    <AppCard style={styles.card}>
      <View style={[styles.iconWrapper, { backgroundColor: palette.bgColor }]}>
        <Ionicons name={iconName} size={20} color={palette.iconColor} />
      </View>
      <Text style={[styles.value, { color: themeColors.navy }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={[styles.label, { color: themeColors.muted }]} numberOfLines={2}>
        {label}
      </Text>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: '48%',
    flexGrow: 1,
    minWidth: 145,
    padding: spacing.md,
    gap: spacing.xs,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  value: {
    ...typography.h2,
    color: colors.navy,
  },
  label: {
    ...typography.caption,
    color: colors.muted,
  },
});
