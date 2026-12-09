import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppButton, AppCard, AppInput, ErrorMessage, Screen } from '@/components';
import { navigateTo, ROUTES } from '@/navigation';
import { spacing } from '@/theme';

import { AuthBrand, NoticeBox, TextLink } from '../components';
import { useCuentaRegresiva } from '../hooks/useCuentaRegresiva';
import { useLogin } from '../hooks/useLogin';
import { limpiarAvisoParaLogin, verAvisoParaLogin } from '../services/sessionNotice';
import { mensajeDeError, segundosDeEspera, validarCorreo } from '../utils/validation';

/**
 * Pantalla de inicio de sesión (POST /auth/login).
 * Al iniciar sesión correctamente no se navega a mano: el Stack protegido
 * del navegador raíz detecta la sesión y muestra la app (o "Cambiar clave").
 */
export function LoginScreen() {
  const params = useLocalSearchParams<{ correo?: string }>();
  const login = useLogin();
  const espera = useCuentaRegresiva();

  const [correo, setCorreo] = useState(typeof params.correo === 'string' ? params.correo : '');
  const [clave, setClave] = useState('');
  const [errores, setErrores] = useState<{ correo?: string; clave?: string }>({});
  const [errorApi, setErrorApi] = useState<string | null>(null);
  // Aviso que dejó el logout o la expiración del token (se muestra una sola vez).
  const [aviso] = useState<string | null>(() => verAvisoParaLogin());
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    limpiarAvisoParaLogin();
  }, []);

  const validar = () => {
    const nuevos = {
      correo: validarCorreo(correo),
      clave: clave ? undefined : 'La clave es obligatoria.',
    };
    setErrores(nuevos);
    return !nuevos.correo && !nuevos.clave;
  };

  const handleLogin = async () => {
    setErrorApi(null);
    if (!validar()) return;

    setCargando(true);
    try {
      await login(correo, clave);
    } catch (error) {
      const segundos = segundosDeEspera(error);
      if (segundos) espera.iniciar(segundos);
      setErrorApi(mensajeDeError(error, { status401: 'Correo o clave incorrectos.' }));
    } finally {
      setCargando(false);
    }
  };

  return (
    <Screen scrollable keyboardAvoiding>
      <AuthBrand
        title="Iniciar sesión"
        subtitle="Facturación electrónica en el ambiente de pruebas de la DGII"
      />

      <AppCard style={styles.card}>
        {aviso ? <NoticeBox message={aviso} /> : null}

        <AppInput
          label="Correo"
          placeholder="ana@correo.com"
          value={correo}
          onChangeText={(texto) => {
            setCorreo(texto);
            if (errores.correo) setErrores((e) => ({ ...e, correo: undefined }));
          }}
          error={errores.correo}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
        />

        <AppInput
          label="Clave"
          placeholder="Tu clave"
          value={clave}
          onChangeText={(texto) => {
            setClave(texto);
            if (errores.clave) setErrores((e) => ({ ...e, clave: undefined }));
          }}
          error={errores.clave}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="password"
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={() => void handleLogin()}
        />

        {errorApi ? (
          <ErrorMessage title="No se pudo iniciar sesión" message={errorApi} compact />
        ) : null}

        <AppButton
          title={espera.estaEsperando ? `Espera ${espera.segundosRestantes} s` : 'Entrar'}
          loading={cargando}
          disabled={espera.estaEsperando}
          onPress={() => void handleLogin()}
        />

        <TextLink
          label="¿Olvidaste tu clave?"
          disabled={cargando}
          onPress={() => navigateTo(ROUTES.FORGOT_PASSWORD)}
        />
      </AppCard>

      <View style={styles.footer}>
        <TextLink
          prefix="¿No tienes cuenta?"
          label="Regístrate"
          disabled={cargando}
          onPress={() => navigateTo(ROUTES.REGISTER)}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  footer: {
    marginTop: spacing.lg,
  },
});
