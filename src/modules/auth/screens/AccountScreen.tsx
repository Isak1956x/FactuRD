import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Image, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader, ErrorMessage, Loading, Screen } from '@/components';
import { useAuth } from '@/hooks';
import { navigateTo, ROUTES } from '@/navigation';
import { colors, radius, spacing, typography } from '@/theme';

import { cerrarSesionApi, obtenerPerfil } from '../services/authService';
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

  const [perfil, setPerfil] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cerrando, setCerrando] = useState(false);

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
            {perfil?.foto_url ? (
              <Image source={{ uri: perfil.foto_url }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarVacio]}>
                <Text style={styles.avatarTexto}>{iniciales(perfil?.nombre, perfil?.apellido)}</Text>
              </View>
            )}
            <Text style={styles.nombre}>{nombreCompleto ?? 'Usuario'}</Text>
            <Text style={styles.correo}>{perfil?.correo ?? user?.email ?? ''}</Text>
          </AppCard>

          {perfil ? (
            <AppCard style={styles.block}>
              <Dato icono="school-outline" etiqueta="Matrícula" valor={perfil.matricula} />
              <Dato icono="calendar-outline" etiqueta="Cuenta creada" valor={formatearFecha(perfil.creado)} />
              <Dato icono="time-outline" etiqueta="Último inicio de sesión" valor={formatearFecha(perfil.ultimo_login)} />
            </AppCard>
          ) : null}

          <AppCard style={[styles.block, styles.acciones]}>
            <AppButton
              title="Cambiar clave"
              variant="outline"
              leftIcon={<Ionicons name="key-outline" size={18} color={colors.navy} />}
              onPress={() => navigateTo(ROUTES.CHANGE_PASSWORD)}
            />
            <AppButton
              title="Cerrar sesión"
              variant="danger"
              loading={cerrando}
              leftIcon={<Ionicons name="log-out-outline" size={18} color={colors.white} />}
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
  return (
    <View style={styles.dato}>
      <Ionicons name={icono} size={18} color={colors.primary} />
      <View style={styles.datoTextos}>
        <Text style={styles.datoEtiqueta}>{etiqueta}</Text>
        <Text style={styles.datoValor}>{valor}</Text>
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
  acciones: {
    gap: spacing.sm,
  },
});
