import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader, AppInput, ErrorMessage, Screen } from '@/components';
import { colors, radius, spacing, typography, useTheme } from '@/theme';

import { NoticeBox } from '../components';
import { useCuentaRegresiva } from '../hooks/useCuentaRegresiva';
import { useLogin } from '../hooks/useLogin';
import { recuperarClave } from '../services/authService';
import {
  limpiarCorreo,
  mensajeDeError,
  segundosDeEspera,
  validarCorreo,
} from '../utils/validation';

/**
 * Recuperar clave (POST /auth/reset).
 * La API devuelve una clave temporal (1 hora, un solo uso) que se MUESTRA en pantalla.
 * Con el botón "Entrar con la clave temporal" se inicia sesión y la app
 * obliga a cambiarla (la API marca `debe_cambiar_clave: true`).
 */
export function ForgotPasswordScreen() {
  const { colors: themeColors } = useTheme();
  const login = useLogin();
  const espera = useCuentaRegresiva();

  const [correo, setCorreo] = useState('');
  const [errorCorreo, setErrorCorreo] = useState<string | undefined>();
  const [errorApi, setErrorApi] = useState<string | null>(null);
  const [claveTemporal, setClaveTemporal] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [entrando, setEntrando] = useState(false);

  const manejarError = (error: unknown) => {
    const segundos = segundosDeEspera(error);
    if (segundos) espera.iniciar(segundos);
    setErrorApi(
      mensajeDeError(error, { status404: 'No hay ninguna cuenta registrada con ese correo.' }),
    );
  };

  const handleRecuperar = async () => {
    setErrorApi(null);
    const error = validarCorreo(correo);
    setErrorCorreo(error);
    if (error) return;

    setCargando(true);
    try {
      const respuesta = await recuperarClave(limpiarCorreo(correo));
      if (!respuesta.clave_temporal) {
        throw new Error('La API no devolvió una clave temporal.');
      }
      setClaveTemporal(respuesta.clave_temporal);
    } catch (e) {
      manejarError(e);
    } finally {
      setCargando(false);
    }
  };

  const handleEntrar = async () => {
    if (!claveTemporal) return;
    setErrorApi(null);
    setEntrando(true);
    try {
      // Al entrar, el navegador raíz lleva directo a "Cambiar clave".
      await login(correo, claveTemporal);
    } catch (e) {
      manejarError(e);
      setEntrando(false);
    }
  };

  return (
    <Screen scrollable keyboardAvoiding>
      <AppHeader
        title="Recuperar clave"
        subtitle="Te daremos una clave temporal para entrar"
        showBack
      />

      <AppCard style={styles.card}>
        {claveTemporal ? (
          <>
            <NoticeBox
              variant="success"
              message="Clave temporal generada. Vence en 1 hora y solo sirve una vez."
            />
            <View
              style={[
                styles.claveBox,
                {
                  borderColor: themeColors.borderStrong,
                  backgroundColor: themeColors.background,
                },
              ]}>
              <Text style={styles.claveLabel}>Tu clave temporal</Text>
              <Text selectable style={[styles.claveValor, { color: themeColors.navy }]}>
                {claveTemporal}
              </Text>
            </View>
            <NoticeBox
              variant="warning"
              message="Al entrar con esta clave tendrás que crear una clave nueva."
            />
          </>
        ) : (
          <AppInput
            label="Correo de tu cuenta"
            placeholder="ana@correo.com"
            value={correo}
            onChangeText={(texto) => {
              setCorreo(texto);
              if (errorCorreo) setErrorCorreo(undefined);
            }}
            error={errorCorreo}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
        )}

        {errorApi ? <ErrorMessage message={errorApi} compact /> : null}

        {claveTemporal ? (
          <AppButton
            title={espera.estaEsperando ? `Espera ${espera.segundosRestantes} s` : 'Entrar con la clave temporal'}
            loading={entrando}
            disabled={espera.estaEsperando}
            onPress={() => void handleEntrar()}
          />
        ) : (
          <AppButton
            title={espera.estaEsperando ? `Espera ${espera.segundosRestantes} s` : 'Generar clave temporal'}
            loading={cargando}
            disabled={espera.estaEsperando}
            onPress={() => void handleRecuperar()}
          />
        )}
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
  claveBox: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    backgroundColor: colors.background,
  },
  claveLabel: {
    ...typography.caption,
  },
  claveValor: {
    ...typography.display,
    ...typography.mono,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: 2,
    color: colors.navy,
    marginTop: spacing.xs,
  },
});
