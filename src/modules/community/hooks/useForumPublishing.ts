import { useCallback, useState } from 'react';

import { createForumAnswer, createForumQuestion } from '../services';
import type { ForumDraft } from '../types';
import { toErrorMessage } from '../utils/errors';

export interface ForumPublishing {
  submitQuestion: (values: ForumDraft) => void;
  submitAnswer: (questionId: string, values: ForumDraft) => void;
  isSubmittingQuestion: boolean;
  questionError: string | null;
  /** Cambia en cada publicación exitosa para remontar el formulario. */
  questionFormKey: number;
  postingAnswerFor: string | null;
  answerErrorFor: (questionId: string) => string | undefined;
  answerFormKey: number;
}

export interface ForumPublishingCallbacks {
  onQuestionPublished?: () => void;
  onAnswerPublished?: (questionId: string) => void;
}

/**
 * Publicación en el foro. Los errores de respuesta se guardan por pregunta:
 * un fallo en una no debe verse como error en la tarjeta de otra.
 */
export function useForumPublishing({
  onQuestionPublished,
  onAnswerPublished,
}: ForumPublishingCallbacks = {}): ForumPublishing {
  const [isSubmittingQuestion, setIsSubmittingQuestion] = useState(false);
  const [questionError, setQuestionError] = useState<string | null>(null);
  const [questionFormKey, setQuestionFormKey] = useState(0);

  const [postingAnswerFor, setPostingAnswerFor] = useState<string | null>(null);
  const [answerErrors, setAnswerErrors] = useState<Record<string, string>>({});
  const [answerFormKey, setAnswerFormKey] = useState(0);

  const submitQuestion = useCallback(
    (values: ForumDraft) => {
      setIsSubmittingQuestion(true);
      setQuestionError(null);

      createForumQuestion({
        titulo: values.titulo ?? '',
        contenido: values.contenido,
      }).then(
        () => {
          setIsSubmittingQuestion(false);
          setQuestionFormKey((key) => key + 1);
          onQuestionPublished?.();
        },
        (error: unknown) => {
          setIsSubmittingQuestion(false);
          setQuestionError(toErrorMessage(error));
        },
      );
    },
    [onQuestionPublished],
  );

  const submitAnswer = useCallback(
    (questionId: string, values: ForumDraft) => {
      setPostingAnswerFor(questionId);
      setAnswerErrors((current) => {
        if (!current[questionId]) return current;
        const next = { ...current };
        delete next[questionId];
        return next;
      });

      createForumAnswer(questionId, { contenido: values.contenido }).then(
        () => {
          setPostingAnswerFor(null);
          setAnswerFormKey((key) => key + 1);
          onAnswerPublished?.(questionId);
        },
        (error: unknown) => {
          setPostingAnswerFor(null);
          setAnswerErrors((current) => ({ ...current, [questionId]: toErrorMessage(error) }));
        },
      );
    },
    [onAnswerPublished],
  );

  const answerErrorFor = useCallback(
    (questionId: string) => answerErrors[questionId],
    [answerErrors],
  );

  return {
    submitQuestion,
    submitAnswer,
    isSubmittingQuestion,
    questionError,
    questionFormKey,
    postingAnswerFor,
    answerErrorFor,
    answerFormKey,
  };
}
