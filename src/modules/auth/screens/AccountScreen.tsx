import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Image, Pressable, RefreshControl, StyleSheet, Switch, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader, ErrorMessage, Loading, Screen } from '@/components';
import { useAuth } from '@/hooks';
import { navigateTo, ROUTES } from '@/navigation';
import { colors, radius, spacing, typography, useTheme } from '@/theme';

import { cerrarSesionApi, obtenerPerfil, subirFotoPerfil } from '../services/authService';
import { dejarAvisoParaLogin } from '../services/sessionNotice';
import type { Usuario } from '../types';
import { mensajeDeError } from '../utils/validation';

function formatearFecha(iso?: string | null): string {
  if (!iso) return '—';
  const fecha = new Date(iso);
  return Number.isNaN(fecha.getTime()) ? '—' : fecha.toLocaleString('es-DO');
}

function iniciales(nombre?: string, apellido?: string): string {
  return `${nombre?.[0] ?? ''}${apellido?.[0] ?? ''}`.toUpperCase() || '?';
}

/**
 * Cuenta y perfil (GET /auth/me).
 * Desde aquí se cambia la clave y se cierra la sesión (POST /auth/logout).
 */
export function AccountScreen() {
  const { user, signOut } = useAuth();
  const { isDark, toggleTheme, colors: themeColors } = useTheme();

  const [perfil, setPerfil] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cerrando, setCerrando] = useState(false);
  const [subiendoFoto, setSubiendoFoto] = useState(false);

  // Para "Reintentar" y deslizar hacia abajo para refrescar.
  const cargarPerfil = useCallback(async () => {
    try {
      const datos = await obtenerPerfil();
      setPerfil(datos);
      setError(null);
    } catch (e) {
      // Si es 401, AuthContext ya borró la sesión y la app vuelve sola al login.
      setError(mensajeDeError(e));
    }
  }, []);

  // Carga inicial del perfil al abrir la pantalla.
  useEffect(() => {
    let activo = true;
    obtenerPerfil()
      .then((datos) => {
        if (activo) setPerfil(datos);
      })
      .catch((e: unknown) => {
        if (activo) setError(mensajeDeError(e));
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  const onRefresh = async () => {
    setRefrescando(true);
    await cargarPerfil();
    setRefrescando(false);
  };

  const cerrarSesion = async () => {
    setCerrando(true);
    try {
      const respuesta = await cerrarSesionApi();
      if (respuesta.mensaje) dejarAvisoParaLogin(respuesta.mensaje);
    } catch {
      // Aunque la API falle (sin internet, token vencido), se borra la sesión local.
    }
    dejarAvisoParaLogin('Sesión cerrada.');
    await signOut();
  };

  const confirmarCerrarSesion = () => {
    Alert.alert('Cerrar sesión', '¿Seguro que deseas salir de tu cuenta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', style: 'destructive', onPress: () => void cerrarSesion() },
    ]);
  };

  const seleccionarFotoPerfil = async (origen: 'camara' | 'galeria') => {
    try {
      const permiso =
        origen === 'camara'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permiso.granted) {
        Alert.alert(
          'Permiso requerido',
          origen === 'camara'
            ? 'Autoriza el acceso a la cámara para tomar tu foto de perfil.'
            : 'Autoriza el acceso a tus fotos para cambiar tu perfil.',
        );
        return;
      }

      const opciones: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      };
      const resultado =
        origen === 'camara'
          ? await ImagePicker.launchCameraAsync(opciones)
          : await ImagePicker.launchImageLibraryAsync(opciones);
      const foto = resultado.canceled ? null : resultado.assets[0];
      if (!foto) return;

      if (foto.fileSize && foto.fileSize > 6 * 1024 * 1024) {
        Alert.alert('Imagen muy pesada', 'La foto no puede superar 6 MB.');
        return;
      }

      setSubiendoFoto(true);
      const response = await subirFotoPerfil(foto);
      if (response.usuario) {
        setPerfil(response.usuario);
      } else {
        await cargarPerfil();
      }
      Alert.alert('Foto actualizada', 'Tu foto de perfil se guardó correctamente.');
    } catch (uploadError) {
      Alert.alert(
        'No se pudo subir la foto',
        mensajeDeError(uploadError),
      );
    } finally {
      setSubiendoFoto(false);
    }
  };

  const cambiarFotoPerfil = () => {
    Alert.alert('Foto de perfil', 'Elige cómo quieres agregarla.', [
      {
        text: 'Tomar foto',
        onPress: () => void seleccionarFotoPerfil('camara'),
      },
      {
        text: 'Elegir de galería',
        onPress: () => void seleccionarFotoPerfil('galeria'),
      },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  const nombreCompleto = perfil ? `${perfil.nombre} ${perfil.apellido}`.trim() : user?.name;

  return (
    <Screen
      scrollable
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => void onRefresh()} />}>
      <AppHeader title="Mi cuenta" subtitle="Perfil y seguridad" showBack />

      {cargando ? (
        <Loading message="Cargando tu perfil..." />
      ) : (
        <>
          {error ? (
            <ErrorMessage
              style={styles.block}
              title="No se pudo cargar el perfil"
              message={error}
              onRetry={() => void cargarPerfil()}
            />
          ) : null}

          <AppCard style={[styles.block, styles.perfil]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cambiar foto de perfil"
              disabled={subiendoFoto}
              onPress={() => void cambiarFotoPerfil()}>
              {perfil?.foto_url ? (
                <Image source={{ uri: perfil.foto_url }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarVacio, { backgroundColor: themeColors.primarySoft }]}>
                  <Text style={[styles.avatarTexto, { color: themeColors.primary }]}>
                    {iniciales(perfil?.nombre, perfil?.apellido)}
                  </Text>
                </View>
              )}
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={subiendoFoto}
              onPress={() => void cambiarFotoPerfil()}>
              <Text style={[styles.photoAction, { color: themeColors.primary }]}>
                {subiendoFoto ? 'Subiendo foto...' : 'Cambiar foto'}
              </Text>
            </Pressable>
            <Text style={[styles.nombre, { color: themeColors.navy }]}>{nombreCompleto ?? 'Usuario'}</Text>
            <Text style={[styles.correo, { color: themeColors.muted }]}>{perfil?.correo ?? user?.email ?? ''}</Text>
          </AppCard>

          {perfil ? (
            <AppCard style={styles.block}>
              <Dato icono="school-outline" etiqueta="Matrícula" valor={perfil.matricula} />
              <Dato icono="calendar-outline" etiqueta="Cuenta creada" valor={formatearFecha(perfil.creado)} />
              <Dato icono="time-outline" etiqueta="Último inicio de sesión" valor={formatearFecha(perfil.ultimo_login)} />
            </AppCard>
          ) : null}

          <AppCard style={[styles.block, styles.acciones]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Configurar mi empresa"
              onPress={() => navigateTo(ROUTES.COMPANY)}
              style={({ pressed }) => [
                styles.companyRow,
                pressed && styles.companyRowPressed,
              ]}>
              <View style={[styles.companyIcon, { backgroundColor: themeColors.primarySoft }]}>
                <Ionicons name="business-outline" size={22} color={themeColors.primary} />
              </View>
              <View style={styles.companyTextWrap}>
                <Text style={[styles.companyTitle, { color: themeColors.navy }]}>Configura tu empresa</Text>
                <Text style={[styles.companySubtitle, { color: themeColors.muted }]}>
                  Tus facturas salen con nombre y logo personalizados
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={themeColors.muted} />
            </Pressable>
            <View style={styles.themeRow}>
              <View style={styles.themeLabelWrap}>
                <Ionicons name="moon-outline" size={18} color={themeColors.navy} />
                <Text style={[styles.themeLabel, { color: themeColors.navy }]}>Modo oscuro</Text>
              </View>
              <Switch value={isDark} onValueChange={toggleTheme} />
            </View>
            <AppButton
              title="Cambiar clave"
              variant="outline"
              leftIcon={<Ionicons name="key-outline" size={18} color={themeColors.navy} />}
              onPress={() => navigateTo(ROUTES.CHANGE_PASSWORD)}
            />
            <AppButton
              title="Cerrar sesión"
              variant="danger"
              loading={cerrando}
              leftIcon={<Ionicons name="log-out-outline" size={18} color="#FFFFFF" />}
              onPress={confirmarCerrarSesion}
            />
          </AppCard>
        </>
      )}
    </Screen>
  );
}

function Dato({
  icono,
  etiqueta,
  valor,
}: {
  icono: React.ComponentProps<typeof Ionicons>['name'];
  etiqueta: string;
  valor: string;
}) {
  const { colors: themeColors } = useTheme();
  return (
    <View style={styles.dato}>
      <Ionicons name={icono} size={18} color={themeColors.primary} />
      <View style={styles.datoTextos}>
        <Text style={[styles.datoEtiqueta, { color: themeColors.muted }]}>{etiqueta}</Text>
        <Text style={[styles.datoValor, { color: themeColors.text }]}>{valor}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    marginTop: spacing.md,
  },
  perfil: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: radius.full,
    marginBottom: spacing.sm,
  },
  avatarVacio: {
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTexto: {
    ...typography.h1,
    color: colors.white,
  },
  photoAction: {
    ...typography.caption,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  nombre: {
    ...typography.h2,
    textAlign: 'center',
  },
  correo: {
    ...typography.subtitle,
    textAlign: 'center',
  },
  dato: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  datoTextos: {
    flex: 1,
  },
  datoEtiqueta: {
    ...typography.caption,
  },
  datoValor: {
    ...typography.bodyMedium,
  },
  themeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  themeLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  themeLabel: {
    ...typography.bodyMedium,
    color: colors.navy,
  },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  companyRowPressed: {
    opacity: 0.75,
  },
  companyIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  companyTextWrap: {
    flex: 1,
  },
  companyTitle: {
    ...typography.bodyMedium,
  },
  companySubtitle: {
    ...typography.caption,
    marginTop: 2,
  },
  acciones: {
    gap: spacing.sm,
  },
});
