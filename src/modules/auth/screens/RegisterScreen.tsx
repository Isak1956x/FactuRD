import { router, type Href } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppButton, AppCard, AppHeader, AppInput, ErrorMessage, Screen } from '@/components';
import { ROUTES } from '@/navigation';
import { spacing } from '@/theme';

import { NoticeBox } from '../components';
import { CLAVE_MIN_LENGTH } from '../config';
import { useCuentaRegresiva } from '../hooks/useCuentaRegresiva';
import { registrarUsuario } from '../services/authService';
import {
  limpiarCorreo,
  mensajeDeError,
  segundosDeEspera,
  validarClave,
  validarConfirmacion,
  validarCorreo,
  validarRequerido,
} from '../utils/validation';

type Campo = 'nombre' | 'apellido' | 'correo' | 'clave' | 'confirmacion';

/** Registro de usuario (POST /usuarios). */
export function RegisterScreen() {
  const espera = useCuentaRegresiva();
  const [form, setForm] = useState<Record<Campo, string>>({
    nombre: '',
    apellido: '',
    correo: '',
    clave: '',
    confirmacion: '',
  });
  const [errores, setErrores] = useState<Partial<Record<Campo, string>>>({});
  const [errorApi, setErrorApi] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const cambiar = (campo: Campo) => (valor: string) => {
    setForm((f) => ({ ...f, [campo]: valor }));
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  const validar = () => {
    const nuevos: Partial<Record<Campo, string>> = {
      nombre: validarRequerido(form.nombre, 'El nombre'),
      apellido: validarRequerido(form.apellido, 'El apellido'),
      correo: validarCorreo(form.correo),
      clave: validarClave(form.clave),
      confirmacion: validarConfirmacion(form.clave, form.confirmacion),
    };
    setErrores(nuevos);
    return Object.values(nuevos).every((e) => !e);
  };

  const handleRegistro = async () => {
    setErrorApi(null);
    if (!validar()) return;

    setCargando(true);
    try {
      const respuesta = await registrarUsuario({
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        correo: limpiarCorreo(form.correo),
        clave: form.clave,
      });
      setExito(respuesta.mensaje ?? 'Cuenta creada correctamente. Ya puedes iniciar sesión.');
    } catch (error) {
      const segundos = segundosDeEspera(error);
      if (segundos) espera.iniciar(segundos);
      setErrorApi(
        mensajeDeError(error, { status409: 'Ya existe una cuenta con ese correo.' }),
      );
    } finally {
      setCargando(false);
    }
  };

  const irAlLogin = () => {
    // Se pasa solo el correo (nunca la clave) para que el login lo traiga escrito.
    router.replace({
      pathname: ROUTES.LOGIN,
      params: { correo: limpiarCorreo(form.correo) },
    } as Href);
  };

  if (exito) {
    return (
      <Screen scrollable>
        <AppHeader title="Crear cuenta" showBack />
        <AppCard style={styles.card}>
          <NoticeBox variant="success" message={exito} />
          <AppButton title="Ir a iniciar sesión" onPress={irAlLogin} />
        </AppCard>
      </Screen>
    );
  }

  return (
    <Screen scrollable keyboardAvoiding>
      <AppHeader title="Crear cuenta" subtitle="Completa tus datos para registrarte" showBack />

      <AppCard style={styles.card}>
        <View style={styles.row}>
          <AppInput
            label="Nombre"
            placeholder="Juan"
            value={form.nombre}
            onChangeText={cambiar('nombre')}
            error={errores.nombre}
            autoCapitalize="words"
            containerStyle={styles.half}
          />
          <AppInput
            label="Apellido"
            placeholder="Pérez"
            value={form.apellido}
            onChangeText={cambiar('apellido')}
            error={errores.apellido}
            autoCapitalize="words"
            containerStyle={styles.half}
          />
        </View>

        <AppInput
          label="Correo"
          placeholder="juan@correo.com"
          value={form.correo}
          onChangeText={cambiar('correo')}
          error={errores.correo}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />

        <AppInput
          label="Clave"
          placeholder={`Mínimo ${CLAVE_MIN_LENGTH} caracteres`}
          value={form.clave}
          onChangeText={cambiar('clave')}
          error={errores.clave}
          isValid={form.clave.length >= CLAVE_MIN_LENGTH}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
        />

        <AppInput
          label="Confirmar clave"
          placeholder="Repite la clave"
          value={form.confirmacion}
          onChangeText={cambiar('confirmacion')}
          error={errores.confirmacion}
          isValid={form.confirmacion.length > 0 && form.confirmacion === form.clave}
          secureTextEntry
          autoCapitalize="none"
        />

        {errorApi ? <ErrorMessage title="No se pudo registrar" message={errorApi} compact /> : null}

        <AppButton
          title={espera.estaEsperando ? `Espera ${espera.segundosRestantes} s` : 'Crear cuenta'}
          loading={cargando}
          disabled={espera.estaEsperando}
          onPress={() => void handleRegistro()}
        />
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  half: {
    flex: 1,
    width: undefined,
  },
});
