import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppCard } from '@/components';
import { colors, radius, spacing, typography } from '@/theme';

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
  accentColor = colors.primary,
  accentBackground = colors.primarySoft,
  onPress,
}: QuickActionCardProps) {
  return (
    <AppCard
      onPress={onPress}
      accessibilityLabel={`${title}: ${subtitle}`}
      style={styles.card}>
      <View style={[styles.iconBox, { backgroundColor: accentBackground }]}>
        <Ionicons name={iconName} size={22} color={accentColor} />
      </View>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <Text style={styles.subtitle} numberOfLines={1}>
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
