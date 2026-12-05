import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppButton, AppInput, ErrorMessage } from '@/components';
import { spacing } from '@/theme';

export interface ForumComposerValues {
  titulo?: string;
  contenido: string;
}

export interface ForumComposerProps {
  /** Si se define, el formulario pide título (nueva pregunta). */
  titleLabel?: string;
  titlePlaceholder?: string;
  contentLabel: string;
  contentPlaceholder: string;
  actionLabel: string;
  submitting?: boolean;
  error?: string | null;
  onSubmit: (values: ForumComposerValues) => void;
}

/**
 * Formulario de publicación del foro. Se remonta con `key` desde la pantalla
 * cuando la publicación termina, así se limpia sin efectos adicionales.
 */
export function ForumComposer({
  titleLabel,
  titlePlaceholder,
  contentLabel,
  contentPlaceholder,
  actionLabel,
  submitting = false,
  error,
  onSubmit,
}: ForumComposerProps) {
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');

  const requiresTitle = Boolean(titleLabel);
  const canSubmit =
    contenido.trim().length > 0 &&
    (!requiresTitle || titulo.trim().length > 0) &&
    !submitting;

  const handlePress = () => {
    if (!canSubmit) {
      return;
    }

    onSubmit({
      ...(requiresTitle ? { titulo: titulo.trim() } : {}),
      contenido: contenido.trim(),
    });
  };

  return (
    <View style={styles.container}>
      {requiresTitle ? (
        <AppInput
          label={titleLabel}
          placeholder={titlePlaceholder}
          value={titulo}
          onChangeText={setTitulo}
          maxLength={140}
        />
      ) : null}

      <AppInput
        label={contentLabel}
        placeholder={contentPlaceholder}
        value={contenido}
        onChangeText={setContenido}
        multiline
      />

      {error ? <ErrorMessage compact message={error} /> : null}

      <AppButton
        title={actionLabel}
        onPress={handlePress}
        loading={submitting}
        disabled={!canSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
});
