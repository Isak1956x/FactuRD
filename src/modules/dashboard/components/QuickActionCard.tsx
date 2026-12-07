import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppCard } from '@/components';
import { colors, radius, spacing, typography, useTheme } from '@/theme';

interface QuickActionCardProps {
  title: string;
  subtitle: string;
  iconName: React.ComponentProps<typeof Ionicons>['name'];
  accentColor?: string;
  accentBackground?: string;
  onPress: () => void;
}

export function QuickActionCard({
  title,
  subtitle,
  iconName,
  accentColor,
  accentBackground,
  onPress,
}: QuickActionCardProps) {
  const { colors: themeColors } = useTheme();
  const resolvedColor = accentColor ?? themeColors.primary;
  const resolvedBg = accentBackground ?? themeColors.primarySoft;

  return (
    <AppCard
      onPress={onPress}
      accessibilityLabel={`${title}: ${subtitle}`}
      style={styles.card}>
      <View style={[styles.iconBox, { backgroundColor: resolvedBg }]}>
        <Ionicons name={iconName} size={22} color={resolvedColor} />
      </View>
      <Text style={[styles.title, { color: themeColors.navy }]} numberOfLines={1}>
        {title}
      </Text>
      <Text style={[styles.subtitle, { color: themeColors.muted }]} numberOfLines={1}>
        {subtitle}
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
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.bodyMedium,
    color: colors.navy,
  },
  subtitle: {
    ...typography.caption,
    color: colors.muted,
    marginTop: 2,
  },
});
