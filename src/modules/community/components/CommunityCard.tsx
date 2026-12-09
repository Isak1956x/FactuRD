import React, { useState } from 'react';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard } from '@/components';
import { colors, radius, spacing, typography, useTheme } from '@/theme';

import { SectionIcon } from './SectionIcon';
import { CARD_THUMB_SIZE, SECTION_ICON_SIZES, SECTION_PRESENTATION } from './sections';
import type { CommunityItem } from '../types';

export interface CommunityCardProps {
  item: CommunityItem;
  expanded?: boolean;
  onPress?: () => void;
  footer?: React.ReactNode;
}

/**
 * Solo el encabezado es táctil: el detalle queda fuera del `Pressable` para que
 * botones y campos de texto reciban el toque sin alternar la tarjeta.
 *
 * `isActive` cubre hover y press; `expanded` es el estado seleccionado.
 */
export function CommunityCard({ item, expanded = false, onPress, footer }: CommunityCardProps) {
  const { colors: themeColors } = useTheme();
  const [isActive, setIsActive] = useState(false);
  const presentation = SECTION_PRESENTATION[item.section];
  const cardStyle = expanded
    ? { backgroundColor: themeColors.borderStrong, borderColor: themeColors.borderStrong }
    : isActive
      ? { backgroundColor: themeColors.border }
      : undefined;

  const header = (
    <View style={styles.row}>
      {item.imageUrl ? (
        <Image
          source={{ uri: item.imageUrl }}
          style={styles.thumb}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />
      ) : (
        <View style={[styles.thumb, { backgroundColor: presentation.background }]}>
          <SectionIcon section={item.section} size={SECTION_ICON_SIZES.card} />
        </View>
      )}

      <View style={styles.content}>
        <Text style={[styles.badge, { color: presentation.foreground }]}>
          {presentation.label}
        </Text>
        <Text style={[styles.title, { color: themeColors.navy }]} numberOfLines={expanded ? undefined : 2}>
          {item.title}
        </Text>
        {item.summary ? (
          <Text style={[styles.summary, { color: themeColors.text }]} numberOfLines={expanded ? undefined : 3}>
            {item.summary}
          </Text>
        ) : null}
        {item.meta ? <Text style={[styles.meta, { color: themeColors.muted }]}>{item.meta}</Text> : null}
      </View>
    </View>
  );

  return (
    <AppCard variant="outlined" style={cardStyle}>
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          accessibilityLabel={`Abrir ${presentation.singular}: ${item.title}`}
          onPress={onPress}
          onPressIn={() => setIsActive(true)}
          onPressOut={() => setIsActive(false)}
          onHoverIn={() => setIsActive(true)}
          onHoverOut={() => setIsActive(false)}>
          {header}
        </Pressable>
      ) : (
        header
      )}

      {expanded ? (
        <View style={[styles.details, { borderTopColor: themeColors.border }]}>
          {(item.details ?? []).map((detail) => (
            <View key={detail.id} style={styles.detailBlock}>
              {detail.author ? (
                <Text style={[styles.detailAuthor, { color: themeColors.navy }]}>{detail.author}</Text>
              ) : null}
              <Text style={[styles.detailText, { color: themeColors.text }]}>{detail.text}</Text>
            </View>
          ))}

          {item.url ? (
            <View style={styles.link}>
              <AppButton
                title="Abrir original"
                variant="secondary"
                onPress={() => {
                  void Linking.openURL(item.url as string);
                }}
              />
            </View>
          ) : null}

          {footer ? (
            <View style={[styles.footer, { borderTopColor: themeColors.border }]}>{footer}</View>
          ) : null}
        </View>
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  hovered: {
    backgroundColor: colors.border,
  },
  selected: {
    backgroundColor: colors.borderStrong,
    borderColor: colors.borderStrong,
  },
  thumb: {
    width: CARD_THUMB_SIZE,
    height: CARD_THUMB_SIZE,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: spacing.xs,
  },
  badge: {
    ...typography.label,
    textTransform: 'uppercase',
  },
  title: {
    ...typography.h3,
  },
  summary: {
    ...typography.body,
  },
  meta: {
    ...typography.caption,
  },
  details: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  detailBlock: {
    gap: spacing.xs,
  },
  detailAuthor: {
    ...typography.label,
  },
  detailText: {
    ...typography.body,
  },
  link: {
    marginTop: spacing.xs,
  },
  footer: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
