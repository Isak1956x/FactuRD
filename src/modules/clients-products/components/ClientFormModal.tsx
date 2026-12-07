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
  Cliente,
  CreateClienteRequest,
  RncLookupResponse,
  UpdateClienteRequest,
} from '../types';
import { isValidRncOrCedula, validateClienteForm } from '../utils/validation';

interface ClientFormModalProps {
  visible: boolean;
  editingClient: Cliente | null;
  onClose: () => void;
  onSave: (
    payload: CreateClienteRequest | UpdateClienteRequest,
    editingId?: string,
  ) => Promise<void>;
  onLookupRnc: (rnc: string) => Promise<RncLookupResponse>;
}

export function ClientFormModal({
  visible,
  editingClient,
  onClose,
  onSave,
  onLookupRnc,
}: ClientFormModalProps) {
  const { colors: themeColors } = useTheme();
  const [rnc, setRnc] = useState('');
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [lookingUp, setLookingUp] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (editingClient) {
        setRnc(editingClient.rnc ?? '');
        setNombre(editingClient.nombre ?? '');
        setCorreo(editingClient.correo ?? '');
        setTelefono(editingClient.telefono ?? '');
        setDireccion(editingClient.direccion ?? '');
      } else {
        setRnc('');
        setNombre('');
        setCorreo('');
        setTelefono('');
        setDireccion('');
      }
      setFieldErrors({});
      setApiError(null);
    }, 0);
    return () => clearTimeout(timeout);
  }, [editingClient, visible]);

  const handleLookupRnc = async () => {
    setApiError(null);
    if (!isValidRncOrCedula(rnc)) {
      setFieldErrors((prev) => ({
        ...prev,
        rnc: 'Ingresa un RNC (9 dígitos) o Cédula (11 dígitos) válido.',
      }));
      return;
    }

    setLookingUp(true);
    try {
      const res = await onLookupRnc(rnc);
      const resolvedName = res.razon_social || res.nombre || res.nombre_comercial || '';
      if (resolvedName) {
        setNombre(resolvedName);
        setFieldErrors((prev) => ({ ...prev, rnc: '', nombre: '' }));
      } else {
        setApiError('RNC encontrado sin nombre registrado en DGII.');
      }
    } catch (err) {
      setApiError(
        isApiClientError(err)
          ? err.message
          : 'No se pudo consultar el RNC en DGII.',
      );
    } finally {
      setLookingUp(false);
    }
  };

  const handleSubmit = async () => {
    const payload: CreateClienteRequest = {
      rnc,
      nombre,
      ...(correo.trim() ? { correo: correo.trim() } : {}),
      ...(telefono.trim() ? { telefono: telefono.trim() } : {}),
      ...(direccion.trim() ? { direccion: direccion.trim() } : {}),
    };

    const errors = validateClienteForm(payload);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    setApiError(null);
    try {
      await onSave(payload, editingClient?.id);
      onClose();
    } catch (err) {
      setApiError(
        isApiClientError(err) ? err.message : 'No se pudo guardar el cliente.',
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
              {editingClient ? 'Editar cliente' : 'Nuevo cliente'}
            </Text>
            <TouchableOpacity onPress={onClose} disabled={submitting}>
              <Text style={[styles.closeText, { color: themeColors.primary }]}>Cerrar</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {apiError ? <ErrorMessage message={apiError} /> : null}

            <View style={styles.rncRow}>
              <View style={styles.rncInputWrap}>
                <AppInput
                  label="RNC / Cédula"
                  placeholder="Ej: 131000000"
                  keyboardType="number-pad"
                  value={rnc}
                  onChangeText={setRnc}
                  error={fieldErrors.rnc}
                />
              </View>
              <View style={styles.rncBtnWrap}>
                <AppButton
                  title={lookingUp ? '...' : 'DGII'}
                  variant="secondary"
                  onPress={handleLookupRnc}
                  loading={lookingUp}
                  disabled={submitting}
                />
              </View>
            </View>

            <AppInput
              label="Nombre o Razón Social"
              placeholder="Ej: Comercial Demo SRL"
              value={nombre}
              onChangeText={setNombre}
              error={fieldErrors.nombre}
            />

            <AppInput
              label="Correo electrónico (opcional)"
              placeholder="cliente@empresa.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={correo}
              onChangeText={setCorreo}
              error={fieldErrors.correo}
            />

            <AppInput
              label="Teléfono (opcional)"
              placeholder="809-555-0100"
              keyboardType="phone-pad"
              value={telefono}
              onChangeText={setTelefono}
            />

            <AppInput
              label="Dirección (opcional)"
              placeholder="Calle, sector, ciudad"
              value={direccion}
              onChangeText={setDireccion}
            />

            <View style={styles.actions}>
              <AppButton
                title={editingClient ? 'Guardar cambios' : 'Crear cliente'}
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
  rncRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  rncInputWrap: {
    flex: 1,
  },
  rncBtnWrap: {
    marginTop: 24,
    width: 88,
  },
  actions: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
});
