import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing, typography, useTheme } from '@/theme';
import { AppButton } from './AppButton';

export interface EmptyStateProps {
  title: string;
  description?: string;
  iconName?: React.ComponentProps<typeof Ionicons>['name'];
  actionLabel?: string;
  onActionPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Estado vacío estándar para listados o secciones sin datos disponibles.
 */
export function EmptyState({
  title,
  description,
  iconName = 'document-text-outline',
  actionLabel,
  onActionPress,
  style,
}: EmptyStateProps) {
  const { colors: themeColors } = useTheme();
  return (
    <View style={[styles.container, style]}>
      <View style={[styles.iconCircle, { backgroundColor: themeColors.primarySoft }]}>
        <Ionicons name={iconName} size={28} color={themeColors.primary} />
      </View>
      <Text style={[styles.title, { color: themeColors.navy }]}>{title}</Text>
      {description ? (
        <Text style={[styles.description, { color: themeColors.muted }]}>{description}</Text>
      ) : null}
      {actionLabel && onActionPress ? (
        <View style={styles.actionWrapper}>
          <AppButton
            title={actionLabel}
            variant="secondary"
            fullWidth={false}
            onPress={onActionPress}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h3,
    textAlign: 'center',
  },
  description: {
    ...typography.caption,
    textAlign: 'center',
    marginTop: spacing.xs,
    maxWidth: 300,
  },
  actionWrapper: {
    marginTop: spacing.md,
  },
});
