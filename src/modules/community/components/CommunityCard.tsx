import React from 'react';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, type AppCardVariant } from '@/components';
import { colors, radius, spacing, typography } from '@/theme';

import { SectionIcon } from './SectionIcon';
import { CARD_THUMB_SIZE, SECTION_ICON_SIZES, SECTION_PRESENTATION } from './sections';
import type { CommunityItem } from '../types';

export interface CommunityCardProps {
  item: CommunityItem;
  /** La misma tarjeta cubre el primer elemento destacado y el resto del listado. */
  featured?: boolean;
  expanded?: boolean;
  onPress?: () => void;
  /** Contenido extra al final del bloque expandido (por ejemplo, responder). */
  footer?: React.ReactNode;
}

/**
 * Tarjeta de contenido del módulo Comunidad.
 *
 * Solo el resumen es táctil: el detalle expandido queda fuera del `Pressable`
 * para que botones y campos de texto reciban el toque sin alternar la tarjeta.
 */
export function CommunityCard({
  item,
  featured = false,
  expanded = false,
  onPress,
  footer,
}: CommunityCardProps) {
  const presentation = SECTION_PRESENTATION[item.section];
  const cardVariant: AppCardVariant = featured ? 'navy' : 'outlined';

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
        <Text
          style={[styles.title, featured && styles.featuredText]}
          numberOfLines={expanded ? undefined : 2}>
          {item.title}
        </Text>
        {item.summary ? (
          <Text
            style={[styles.summary, featured && styles.featuredSoftText]}
            numberOfLines={expanded ? undefined : 3}>
            {item.summary}
          </Text>
        ) : null}
        {item.meta ? (
          <Text style={[styles.meta, featured && styles.featuredSoftText]}>
            {item.meta}
          </Text>
        ) : null}
      </View>
    </View>
  );

  return (
    <AppCard variant={cardVariant}>
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          accessibilityLabel={`Abrir ${presentation.singular}: ${item.title}`}
          onPress={onPress}
          style={({ pressed }) => (pressed ? styles.pressed : undefined)}>
          {header}
        </Pressable>
      ) : (
        header
      )}

      {expanded ? (
        <View style={styles.details}>
          {(item.details ?? []).map((detail) => (
            <View key={detail.id} style={styles.detailBlock}>
              {detail.author ? (
                <Text style={[styles.detailAuthor, featured && styles.featuredSoftText]}>
                  {detail.author}
                </Text>
              ) : null}
              <Text style={[styles.detailText, featured && styles.featuredSoftText]}>
                {detail.text}
              </Text>
            </View>
          ))}

          {item.url ? (
            <View style={styles.link}>
              <AppButton
                title="Abrir original"
                variant={featured ? 'outline' : 'secondary'}
                onPress={() => {
                  void Linking.openURL(item.url as string);
                }}
              />
            </View>
          ) : null}

          {footer ? <View style={styles.footer}>{footer}</View> : null}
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
  pressed: {
    opacity: 0.85,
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
  featuredText: {
    color: colors.white,
  },
  featuredSoftText: {
    color: colors.navySoft,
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
