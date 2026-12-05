import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import { colors, spacing, typography } from '@/theme';
import { isApiClientError } from '@/services';

import {
  CommunityCard,
  ForumComposer,
  SectionFilter,
  SECTION_PRESENTATION,
} from '../components';
import type { ForumComposerValues } from '../components';
import {
  createForumAnswer,
  createForumQuestion,
  loadItemDetails,
  loadSection,
} from '../services';
import type { CommunityDetail, CommunityItem, CommunitySection } from '../types';

type LoadStatus = 'loading' | 'ready' | 'error';

const FALLBACK_ERROR = 'No se pudo cargar el contenido. Intenta de nuevo.';

function toMessage(error: unknown): string {
  if (isApiClientError(error)) {
    if (error.code === 'UNAUTHORIZED') {
      return 'La API pide autenticación. Revisa la matrícula configurada o inicia sesión.';
    }
    return error.message;
  }
  return FALLBACK_ERROR;
}

/** Pantalla de Comunidad y Contenido (Integrante 7). */
export function CommunityScreen() {
  const { isAuthenticated } = useAuth();

  const [section, setSection] = useState<CommunitySection>('noticias');
  const [items, setItems] = useState<CommunityItem[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [detailsById, setDetailsById] = useState<Record<string, CommunityDetail[]>>({});
  const [detailErrors, setDetailErrors] = useState<Record<string, string>>({});

  const [questionKey, setQuestionKey] = useState(0);
  const [isPostingQuestion, setIsPostingQuestion] = useState(false);
  const [questionError, setQuestionError] = useState<string | null>(null);

  const [answerKey, setAnswerKey] = useState(0);
  const [postingAnswerFor, setPostingAnswerFor] = useState<string | null>(null);
  const [answerError, setAnswerError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    loadSection(section, { signal: controller.signal }).then(
      (data) => {
        if (!active) return;
        setItems(data);
        setStatus('ready');
        setIsRefreshing(false);
      },
      (error: unknown) => {
        if (!active) return;
        setErrorMessage(toMessage(error));
        setStatus('error');
        setIsRefreshing(false);
      },
    );

    return () => {
      active = false;
      controller.abort();
    };
  }, [section, reloadToken]);

  const handleSelectSection = useCallback((next: CommunitySection) => {
    if (next === section) {
      return;
    }

    setSection(next);
    setStatus('loading');
    setErrorMessage(null);
    setItems([]);
    setExpandedId(null);
    setDetailsById({});
    setDetailErrors({});
    setQuestionError(null);
    setAnswerError(null);
  }, [section]);

  const handleRetry = useCallback(() => {
    setStatus('loading');
    setErrorMessage(null);
    setReloadToken((token) => token + 1);
  }, []);

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    setReloadToken((token) => token + 1);
  }, []);

  const handleToggle = useCallback(
    (item: CommunityItem) => {
      const isClosing = expandedId === item.id;
      setExpandedId(isClosing ? null : item.id);
      setAnswerError(null);

      if (isClosing || detailsById[item.id] || detailErrors[item.id]) {
        return;
      }

      loadItemDetails(item).then(
        (details) => {
          setDetailsById((current) => ({ ...current, [item.id]: details }));
        },
        (error: unknown) => {
          setDetailErrors((current) => ({ ...current, [item.id]: toMessage(error) }));
        },
      );
    },
    [detailErrors, detailsById, expandedId],
  );

  const handleCreateQuestion = useCallback((values: ForumComposerValues) => {
    setIsPostingQuestion(true);
    setQuestionError(null);

    createForumQuestion({
      titulo: values.titulo ?? '',
      contenido: values.contenido,
    }).then(
      () => {
        setIsPostingQuestion(false);
        setQuestionKey((key) => key + 1);
        setReloadToken((token) => token + 1);
      },
      (error: unknown) => {
        setIsPostingQuestion(false);
        setQuestionError(toMessage(error));
      },
    );
  }, []);

  const handleCreateAnswer = useCallback(
    (item: CommunityItem, values: ForumComposerValues) => {
      setPostingAnswerFor(item.id);
      setAnswerError(null);

      createForumAnswer(item.id, { contenido: values.contenido }).then(
        () => {
          setPostingAnswerFor(null);
          setAnswerKey((key) => key + 1);
          loadItemDetails(item).then(
            (details) => {
              setDetailsById((current) => ({ ...current, [item.id]: details }));
            },
            () => undefined,
          );
        },
        (error: unknown) => {
          setPostingAnswerFor(null);
          setAnswerError(toMessage(error));
        },
      );
    },
    [],
  );

  const visibleItems = useMemo(
    () => items.map((item) => {
      const details = detailsById[item.id];
      return details ? { ...item, details } : item;
    }),
    [detailsById, items],
  );

  const showQuestionComposer = section === 'foro' && isAuthenticated;

  return (
    <Screen
      scrollable
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }>
      <AppHeader
        title="Comunidad y contenido"
        subtitle="Noticias, videos y foro de facturación electrónica"
      />

      <View style={styles.filters}>
        <Text style={styles.sectionTitle}>Explorar</Text>
        <SectionFilter selected={section} onSelect={handleSelectSection} />
      </View>

      {section === 'foro' && !isAuthenticated ? (
        <AppCard variant="soft" style={styles.block}>
          <View style={styles.notice}>
            <Text style={styles.noticeText}>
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
            <Text style={styles.sectionTitle}>Nueva pregunta</Text>
            <ForumComposer
              key={questionKey}
              titleLabel="Título"
              titlePlaceholder="¿Qué necesitas saber?"
              contentLabel="Detalle"
              contentPlaceholder="Explica tu duda con contexto"
              actionLabel="Publicar pregunta"
              submitting={isPostingQuestion}
              error={questionError}
              onSubmit={handleCreateQuestion}
            />
          </View>
        </AppCard>
      ) : null}

      {status === 'loading' ? (
        <Loading message="Cargando contenido..." style={styles.block} />
      ) : null}

      {status === 'error' && errorMessage ? (
        <ErrorMessage
          message={errorMessage}
          onRetry={handleRetry}
          style={styles.block}
        />
      ) : null}

      {status === 'ready' ? (
        <View style={styles.list}>
          {visibleItems.length === 0 ? (
            <EmptyState
              iconName={SECTION_PRESENTATION[section].icon}
              title={`Sin ${SECTION_PRESENTATION[section].label.toLowerCase()} por ahora`}
              description="Vuelve a intentarlo en un momento o desliza para actualizar."
              actionLabel="Actualizar"
              onActionPress={handleRefresh}
            />
          ) : (
            visibleItems.map((item, index) => {
              const isExpanded = expandedId === item.id;
              const detailError = detailErrors[item.id];
              const isDetailLoading = isExpanded && !item.details && !detailError;
              const canReply = item.section === 'foro' && isAuthenticated;

              return (
                <View key={item.id} style={styles.item}>
                  <CommunityCard
                    item={item}
                    featured={section === 'noticias' && index === 0}
                    expanded={isExpanded}
                    onPress={() => handleToggle(item)}
                    footer={
                      canReply ? (
                        <ForumComposer
                          key={`${item.id}-${answerKey}`}
                          contentLabel="Tu respuesta"
                          contentPlaceholder="Comparte cómo se resuelve"
                          actionLabel="Responder"
                          submitting={postingAnswerFor === item.id}
                          error={answerError}
                          onSubmit={(values) => handleCreateAnswer(item, values)}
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
