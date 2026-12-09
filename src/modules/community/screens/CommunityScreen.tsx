import React, { useCallback, useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  AppCard,
  AppHeader,
  EmptyState,
  ErrorMessage,
  Loading,
  Screen,
} from '@/components';
import { useAuth } from '@/hooks';
import { ROUTES, navigateTo } from '@/navigation';
import { colors, spacing, typography, useTheme } from '@/theme';

import {
  CommunityCard,
  ForumComposer,
  SectionFilter,
  SECTION_PRESENTATION,
} from '../components';
import { useCommunityDetails, useCommunityFeed, useForumPublishing } from '../hooks';
import type { CommunitySection } from '../types';

export function CommunityScreen() {
  const { colors: themeColors } = useTheme();
  const { isAuthenticated } = useAuth();
  const [section, setSection] = useState<CommunitySection>('noticias');

  const {
    items,
    status,
    errorMessage,
    isRefreshing,
    retry,
    refresh,
    invalidate,
    reset: resetFeed,
  } = useCommunityFeed(section);
  const {
    expandedId,
    detailsFor,
    errorFor,
    toggle,
    reload: reloadDetails,
    reset: resetDetails,
  } = useCommunityDetails();
  const {
    submitQuestion,
    submitAnswer,
    isSubmittingQuestion,
    questionError,
    questionFormKey,
    postingAnswerFor,
    answerErrorFor,
    answerFormKey,
  } = useForumPublishing({
    onQuestionPublished: invalidate,
    onAnswerPublished: (questionId) => reloadDetails({ id: questionId, section: 'foro' }),
  });

  const handleSelectSection = useCallback(
    (next: CommunitySection) => {
      if (next === section) {
        return;
      }

      setSection(next);
      resetFeed();
      resetDetails();
    },
    [resetDetails, resetFeed, section],
  );

  const visibleItems = useMemo(
    () =>
      items.map((item) => {
        const details = detailsFor(item.id);
        return details ? { ...item, details } : item;
      }),
    [detailsFor, items],
  );

  const showQuestionComposer = section === 'foro' && isAuthenticated;

  return (
    <Screen
      scrollable
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={refresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }>
      <AppHeader
        title="Comunidad y contenido"
        subtitle="Noticias, videos y foro de facturación electrónica"
      />

      <View style={styles.filters}>
        <Text style={[styles.sectionTitle, { color: themeColors.navy }]}>Explorar</Text>
        <SectionFilter selected={section} onSelect={handleSelectSection} />
      </View>

      {section === 'foro' && !isAuthenticated ? (
        <AppCard variant="soft" style={styles.block}>
          <View style={styles.notice}>
            <Text style={[styles.noticeText, { color: themeColors.text }]}>
              Inicia sesión para publicar preguntas y respuestas en el foro.
            </Text>
            <AppButton
              title="Ir a mi cuenta"
              variant="secondary"
              onPress={() => navigateTo(ROUTES.ACCOUNT)}
            />
          </View>
        </AppCard>
      ) : null}

      {showQuestionComposer ? (
        <AppCard style={styles.block}>
          <View style={styles.composer}>
            <Text style={[styles.sectionTitle, { color: themeColors.navy }]}>Nueva pregunta</Text>
            <ForumComposer
              key={questionFormKey}
              titleLabel="Título"
              titlePlaceholder="¿Qué necesitas saber?"
              contentLabel="Detalle"
              contentPlaceholder="Explica tu duda con contexto"
              actionLabel="Publicar pregunta"
              submitting={isSubmittingQuestion}
              error={questionError}
              onSubmit={submitQuestion}
            />
          </View>
        </AppCard>
      ) : null}

      {status === 'loading' ? <Loading message="Cargando contenido..." style={styles.block} /> : null}

      {status === 'error' && errorMessage ? (
        <ErrorMessage message={errorMessage} onRetry={retry} style={styles.block} />
      ) : null}

      {status === 'ready' ? (
        <View style={styles.list}>
          {visibleItems.length === 0 ? (
            <EmptyState
              iconName={SECTION_PRESENTATION[section].icon}
              title={`Sin ${SECTION_PRESENTATION[section].label.toLowerCase()} por ahora`}
              description="Vuelve a intentarlo en un momento o desliza para actualizar."
              actionLabel="Actualizar"
              onActionPress={refresh}
            />
          ) : (
            visibleItems.map((item) => {
              const isExpanded = expandedId === item.id;
              const detailError = errorFor(item.id);
              const isDetailLoading = isExpanded && !item.details && !detailError;
              const canReply = item.section === 'foro' && isAuthenticated;

              return (
                <View key={item.id} style={styles.item}>
                  <CommunityCard
                    item={item}
                    expanded={isExpanded}
                    onPress={() => toggle(item)}
                    footer={
                      canReply ? (
                        <ForumComposer
                          key={`${item.id}-${answerFormKey}`}
                          contentLabel="Tu respuesta"
                          contentPlaceholder="Comparte cómo se resuelve"
                          actionLabel="Responder"
                          submitting={postingAnswerFor === item.id}
                          error={answerErrorFor(item.id)}
                          onSubmit={(values) => submitAnswer(item.id, values)}
                        />
                      ) : null
                    }
                  />
                  {isDetailLoading ? (
                    <Loading size="small" message="Cargando detalle..." style={styles.inline} />
                  ) : null}
                  {detailError ? (
                    <ErrorMessage message={detailError} compact style={styles.inline} />
                  ) : null}
                </View>
              );
            })
          )}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
  },
  block: {
    marginTop: spacing.md,
  },
  notice: {
    gap: spacing.sm,
  },
  noticeText: {
    ...typography.body,
  },
  composer: {
    gap: spacing.md,
  },
  list: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
  item: {
    gap: spacing.sm,
  },
  inline: {
    marginTop: spacing.xs,
  },
});
