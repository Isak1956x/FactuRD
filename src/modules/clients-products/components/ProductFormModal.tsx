import React, { useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { AppButton, AppInput, ErrorMessage } from '@/components';
import { isApiClientError } from '@/services/api';
import { colors, radius, spacing, typography, useTheme } from '@/theme';

import type {
  BienServicioType,
  CreateProductoRequest,
  Producto,
  TasaItbis,
  UpdateProductoRequest,
} from '../types';
import { validateProductoForm } from '../utils/validation';

interface ProductFormModalProps {
  visible: boolean;
  editingProduct: Producto | null;
  onClose: () => void;
  onSave: (
    payload: CreateProductoRequest | UpdateProductoRequest,
    editingId?: string,
  ) => Promise<void>;
}

const ITBIS_OPTIONS: TasaItbis[] = [18, 16, 0];

export function ProductFormModal({
  visible,
  editingProduct,
  onClose,
  onSave,
}: ProductFormModalProps) {
  const { colors: themeColors } = useTheme();
  const [nombre, setNombre] = useState('');
  const [precioText, setPrecioText] = useState('');
  const [tasaItbis, setTasaItbis] = useState<TasaItbis>(18);
  const [bienServicio, setBienServicio] = useState<BienServicioType>(1);
  const [categoria, setCategoria] = useState('');
  const [imagenUrl, setImagenUrl] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (editingProduct) {
        setNombre(editingProduct.nombre ?? '');
        const initialPrice = editingProduct.precio ?? editingProduct.precio_unitario;
        setPrecioText(initialPrice !== undefined ? String(initialPrice) : '');
        setTasaItbis(
          ([0, 16, 18].includes(Number(editingProduct.tasa_itbis))
            ? Number(editingProduct.tasa_itbis)
            : 18) as TasaItbis,
        );
        setBienServicio(editingProduct.bien_servicio === 2 ? 2 : 1);
        setCategoria(editingProduct.categoria ?? '');
        setImagenUrl(editingProduct.imagen_url ?? '');
      } else {
        setNombre('');
        setPrecioText('');
        setTasaItbis(18);
        setBienServicio(1);
        setCategoria('');
        setImagenUrl('');
      }
      setFieldErrors({});
      setApiError(null);
    }, 0);
    return () => clearTimeout(timeout);
  }, [editingProduct, visible]);

  const handleSubmit = async () => {
    const normalizedPrice = precioText.trim().replace(',', '.');
    const parsedPrice = normalizedPrice === '' ? Number.NaN : Number(normalizedPrice);
    const payload: CreateProductoRequest = {
      nombre,
      precio: parsedPrice,
      tasa_itbis: tasaItbis,
      bien_servicio: bienServicio,
      ...(categoria.trim() ? { categoria: categoria.trim() } : {}),
      ...(imagenUrl.trim() ? { imagen_url: imagenUrl.trim() } : {}),
    };

    const errors = validateProductoForm(payload);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    setApiError(null);
    try {
      await onSave(payload, editingProduct?.id);
      onClose();
    } catch (err) {
      setApiError(
        isApiClientError(err) ? err.message : 'No se pudo guardar el producto.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: themeColors.white }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: themeColors.navy }]}>
              {editingProduct ? 'Editar producto' : 'Nuevo producto'}
            </Text>
            <TouchableOpacity onPress={onClose} disabled={submitting}>
              <Text style={[styles.closeText, { color: themeColors.primary }]}>Cerrar</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {apiError ? <ErrorMessage message={apiError} /> : null}

            <Text style={[styles.label, { color: themeColors.text }]}>¿Qué vende?</Text>
            <View style={[styles.segmented, { backgroundColor: themeColors.background }]}>
              <TouchableOpacity
                style={[styles.segment, bienServicio === 1 && { backgroundColor: themeColors.white }]}
                onPress={() => setBienServicio(1)}
              >
                <Text
                  style={[
                    styles.segmentText,
                    { color: themeColors.muted },
                    bienServicio === 1 && { color: themeColors.navy },
                  ]}
                >
                  📦 Producto (bien)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.segment, bienServicio === 2 && { backgroundColor: themeColors.white }]}
                onPress={() => setBienServicio(2)}
              >
                <Text
                  style={[
                    styles.segmentText,
                    { color: themeColors.muted },
                    bienServicio === 2 && { color: themeColors.navy },
                  ]}
                >
                  🛠️ Servicio
                </Text>
              </TouchableOpacity>
            </View>

            <AppInput
              label="Nombre"
              placeholder="Ej: Consultoría de software"
              value={nombre}
              onChangeText={setNombre}
              error={fieldErrors.nombre}
            />

            <View style={styles.row}>
              <View style={styles.priceWrap}>
                <AppInput
                  label="Precio (sin ITBIS)"
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  value={precioText}
                  onChangeText={setPrecioText}
                  error={fieldErrors.precio}
                />
              </View>
              <View style={styles.itbisWrap}>
                <Text style={[styles.label, { color: themeColors.text }]}>ITBIS</Text>
                <View style={styles.chipRow}>
                  {ITBIS_OPTIONS.map((rate) => (
                    <TouchableOpacity
                      key={rate}
                      style={[
                        styles.chip,
                        { backgroundColor: themeColors.white, borderColor: themeColors.borderStrong },
                        tasaItbis === rate && { backgroundColor: themeColors.primary, borderColor: themeColors.primary },
                      ]}
                      onPress={() => setTasaItbis(rate)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          { color: themeColors.text },
                          tasaItbis === rate && styles.chipTextActive,
                        ]}
                      >
                        {rate}%
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            <AppInput
              label="Categoría"
              placeholder="Ej: Servicios profesionales"
              value={categoria}
              onChangeText={setCategoria}
            />

            <AppInput
              label="URL de imagen"
              placeholder="https://..."
              autoCapitalize="none"
              keyboardType="url"
              value={imagenUrl}
              onChangeText={setImagenUrl}
            />

            <View style={styles.actions}>
              <AppButton
                title="Guardar"
                onPress={handleSubmit}
                loading={submitting}
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 33, 61, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.navy,
  },
  closeText: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  label: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
    marginTop: spacing.xs,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: 4,
    marginBottom: spacing.md,
  },
  segment: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: radius.sm,
  },
  segmentActive: {
    backgroundColor: colors.white,
  },
  segmentText: {
    ...typography.caption,
    color: colors.muted,
    fontWeight: '600',
  },
  segmentTextActive: {
    color: colors.navy,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  priceWrap: {
    flex: 1,
  },
  itbisWrap: {
    flex: 1,
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: 2,
  },
  chip: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.muted,
    backgroundColor: colors.white,
  },
  chipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  chipText: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
  },
  chipTextActive: {
    color: colors.white,
  },
  actions: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
});
