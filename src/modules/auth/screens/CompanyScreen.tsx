import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  AppCard,
  AppHeader,
  AppInput,
  ErrorMessage,
  Loading,
  Screen,
} from '@/components';
import { env } from '@/config';
import { isApiClientError } from '@/services';
import { radius, spacing, typography, useTheme } from '@/theme';

import {
  guardarMiEmpresa,
  obtenerMiEmpresa,
  quitarLogoEmpresa,
  restablecerMiEmpresa,
  subirLogoEmpresa,
} from '../services/authService';
import type { MiEmpresa } from '../types';
import { mensajeDeError } from '../utils/validation';

function resolveUrl(url?: string | null): string | null {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return `${env.apiBaseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function CompanyScreen() {
  const { colors: themeColors } = useTheme();
  const [empresa, setEmpresa] = useState<MiEmpresa | null>(null);
  const [nombre, setNombre] = useState('');
  const [nombreComercial, setNombreComercial] = useState('');
  const [direccion, setDireccion] = useState('');
  const [telefono, setTelefono] = useState('');
  const [correo, setCorreo] = useState('');
  const [sitioWeb, setSitioWeb] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [subiendoLogo, setSubiendoLogo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const datos = await obtenerMiEmpresa();
      setEmpresa(datos);
      setNombre(datos.nombre ?? '');
      setNombreComercial(datos.nombre_comercial ?? '');
      setDireccion(datos.direccion ?? '');
      setTelefono(datos.telefono ?? '');
      setCorreo(datos.correo ?? '');
      setSitioWeb(datos.sitio_web ?? '');
    } catch (requestError) {
      setError(
        isApiClientError(requestError)
          ? requestError.message
          : mensajeDeError(requestError),
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      void cargar();
    }, 0);
    return () => clearTimeout(timeout);
  }, [cargar]);

  const guardar = async () => {
    if (nombre.trim().length < 2) {
      Alert.alert('Nombre requerido', 'Ingresa al menos 2 caracteres.');
      return;
    }

    setGuardando(true);
    try {
      const datos = await guardarMiEmpresa({
        nombre: nombre.trim(),
        nombre_comercial: nombreComercial.trim(),
        direccion: direccion.trim(),
        telefono: telefono.trim(),
        correo: correo.trim(),
        sitio_web: sitioWeb.trim(),
      });
      setEmpresa(datos);
      Alert.alert('Empresa guardada', 'Los datos aparecerán en tus PDFs y proformas.');
    } catch (requestError) {
      Alert.alert(
        'No se pudo guardar',
        isApiClientError(requestError)
          ? requestError.message
          : mensajeDeError(requestError),
      );
    } finally {
      setGuardando(false);
    }
  };

  const elegirLogo = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permiso requerido', 'Autoriza el acceso a las fotos para subir el logo.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });
    if (result.canceled || !result.assets[0]) return;

    if (result.assets[0].fileSize && result.assets[0].fileSize > 6 * 1024 * 1024) {
      Alert.alert('Logo muy pesado', 'El archivo no puede superar 6 MB.');
      return;
    }

    setSubiendoLogo(true);
    try {
      await subirLogoEmpresa(result.assets[0]);
      await cargar();
      Alert.alert('Logo actualizado', 'El logo aparecerá en tus PDFs y proformas.');
    } catch (requestError) {
      Alert.alert(
        'No se pudo subir el logo',
        isApiClientError(requestError)
          ? requestError.message
          : mensajeDeError(requestError),
      );
    } finally {
      setSubiendoLogo(false);
    }
  };

  const quitarLogo = async () => {
    setSubiendoLogo(true);
    try {
      await quitarLogoEmpresa();
      await cargar();
    } catch (requestError) {
      Alert.alert(
        'No se pudo quitar el logo',
        isApiClientError(requestError)
          ? requestError.message
          : mensajeDeError(requestError),
      );
    } finally {
      setSubiendoLogo(false);
    }
  };

  const restablecer = async () => {
    Alert.alert(
      'Restablecer empresa',
      'Se volverán a usar los datos de tu cuenta en las facturas.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restablecer',
          style: 'destructive',
          onPress: async () => {
            setGuardando(true);
            try {
              await restablecerMiEmpresa();
              await cargar();
            } catch (requestError) {
              Alert.alert(
                'No se pudo restablecer',
                isApiClientError(requestError)
                  ? requestError.message
                  : mensajeDeError(requestError),
              );
            } finally {
              setGuardando(false);
            }
          },
        },
      ],
    );
  };

  const logoUrl =
    resolveUrl(empresa?.logo_url) ??
    resolveUrl(empresa?.logo_por_defecto_url);

  return (
    <Screen scrollable>
      <AppHeader title="Mi empresa" subtitle="Datos y logo en tus comprobantes" showBack />

      {cargando ? (
        <Loading message="Cargando datos de la empresa..." />
      ) : error ? (
        <ErrorMessage
          title="No se pudo cargar la empresa"
          message={error}
          onRetry={() => void cargar()}
        />
      ) : (
        <>
          <AppCard style={styles.logoCard}>
            <View style={[styles.logoBox, { backgroundColor: themeColors.navySoft }]}>
              {logoUrl ? (
                <Image source={{ uri: logoUrl }} style={styles.logo} resizeMode="contain" />
              ) : (
                <Ionicons name="sad-outline" size={48} color={themeColors.muted} />
              )}
            </View>
            <View style={styles.logoActions}>
              <Pressable
                accessibilityRole="button"
                disabled={subiendoLogo}
                onPress={() => void elegirLogo()}>
                <Text style={[styles.logoAction, { color: themeColors.primary }]}>
                  {subiendoLogo ? 'Procesando...' : 'Cambiar logo'}
                </Text>
              </Pressable>
              {empresa?.logo_url ? (
                <Pressable
                  accessibilityRole="button"
                  disabled={subiendoLogo}
                  onPress={() => void quitarLogo()}>
                  <Text style={[styles.logoAction, { color: themeColors.danger }]}>Quitar logo</Text>
                </Pressable>
              ) : null}
            </View>
          </AppCard>

          {empresa?.rnc_impreso ? (
            <AppCard style={styles.infoCard}>
              <Text style={[styles.infoLabel, { color: themeColors.muted }]}>RNC impreso</Text>
              <Text style={[styles.infoValue, { color: themeColors.navy }]}>{empresa.rnc_impreso}</Text>
            </AppCard>
          ) : null}

          <AppCard style={styles.formCard}>
            <AppInput
              label="Nombre o razón social"
              placeholder="Mi empresa SRL"
              value={nombre}
              onChangeText={setNombre}
            />
            <AppInput
              label="Nombre comercial"
              placeholder="Nombre comercial"
              value={nombreComercial}
              onChangeText={setNombreComercial}
            />
            <AppInput
              label="Dirección"
              placeholder="Calle, sector y ciudad"
              value={direccion}
              onChangeText={setDireccion}
            />
            <AppInput
              label="Teléfono"
              placeholder="809-555-0000"
              value={telefono}
              onChangeText={setTelefono}
              keyboardType="phone-pad"
            />
            <AppInput
              label="Correo"
              placeholder="ventas@empresa.com"
              value={correo}
              onChangeText={setCorreo}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <AppInput
              label="Sitio web"
              placeholder="https://miempresa.com"
              value={sitioWeb}
              onChangeText={setSitioWeb}
              autoCapitalize="none"
            />

            <AppButton
              title="Guardar empresa"
              loading={guardando}
              onPress={() => void guardar()}
            />
            <AppButton
              title="Restablecer datos"
              variant="outline"
              disabled={guardando}
              onPress={() => void restablecer()}
            />
          </AppCard>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  logoCard: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  logoBox: {
    width: 160,
    height: 160,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  logoActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  logoAction: {
    ...typography.label,
  },
  infoCard: {
    marginTop: spacing.md,
  },
  infoLabel: {
    ...typography.caption,
  },
  infoValue: {
    ...typography.h3,
    marginTop: 2,
  },
  formCard: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
});
