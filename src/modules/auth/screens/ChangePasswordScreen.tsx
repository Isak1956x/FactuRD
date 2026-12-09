import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { BackHandler, StyleSheet } from 'react-native';

import { AppButton, AppCard, AppHeader, AppInput, ErrorMessage, Screen } from '@/components';
import { useAuth } from '@/hooks';
import { isApiClientError } from '@/services';
import { spacing } from '@/theme';

import { NoticeBox, TextLink } from '../components';
import { CLAVE_MIN_LENGTH } from '../config';
import { cambiarClave, cerrarSesionApi, obtenerPerfil } from '../services/authService';
import { marcarDebeCambiarClave, useBanderaCambioClave } from '../services/passwordChangeFlag';
import { mensajeDeError, validarClave, validarConfirmacion } from '../utils/validation';

type Campo = 'actual' | 'nueva' | 'confirmacion';

/**
 * Cambiar clave (POST /auth/cambiar-clave).
 * Tiene dos modos:
 * - Obligatorio: entró con clave temporal. No se pide la clave actual
 *   (la API no la exige) y no se puede salir de esta pantalla sin cambiarla.
 * - Voluntario: desde "Cuenta", pide la clave actual.
 */
export function ChangePasswordScreen() {
  const { signOut } = useAuth();
  const { debeCambiar } = useBanderaCambioClave();

  const [form, setForm] = useState<Record<Campo, string>>({ actual: '', nueva: '', confirmacion: '' });
  const [errores, setErrores] = useState<Partial<Record<Campo, string>>>({});
  const [errorApi, setErrorApi] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  // En modo obligatorio se bloquea el botón "atrás" de Android.
  useFocusEffect(
    useCallback(() => {
      if (!debeCambiar) return undefined;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
      return () => sub.remove();
    }, [debeCambiar]),
  );

  const cambiar = (campo: Campo) => (valor: string) => {
    setForm((f) => ({ ...f, [campo]: valor }));
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  const validar = () => {
    const nuevos: Partial<Record<Campo, string>> = {
      actual: debeCambiar ? undefined : form.actual ? undefined : 'La clave actual es obligatoria.',
      nueva: validarClave(form.nueva, 'La clave nueva'),
      confirmacion: validarConfirmacion(form.nueva, form.confirmacion),
    };
    if (!nuevos.nueva && !debeCambiar && form.nueva === form.actual) {
      nuevos.nueva = 'La clave nueva debe ser distinta a la actual.';
    }
    setErrores(nuevos);
    return Object.values(nuevos).every((e) => !e);
  };

  const handleGuardar = async () => {
    setErrorApi(null);
    if (!validar()) return;

    setCargando(true);
    try {
      const respuesta = await cambiarClave(
        debeCambiar ? { nueva: form.nueva } : { actual: form.actual, nueva: form.nueva },
      );
      setForm({ actual: '', nueva: '', confirmacion: '' });

      if (debeCambiar) {
        await marcarDebeCambiarClave(false);
        router.replace('/');
        return;
      }
      setExito(respuesta.mensaje ?? 'Tu clave se actualizó correctamente.');
    } catch (error) {
      if (!debeCambiar && isApiClientError(error) && error.status === 401) {
        try {
          await obtenerPerfil();
          setErrorApi('La clave actual no es correcta. Verifícala e intenta nuevamente.');
        } catch (sessionError) {
          if (isApiClientError(sessionError) && sessionError.status === 401) {
            await signOut();
            router.replace('/login');
          } else {
            setErrorApi(mensajeDeError(sessionError));
          }
        }
        return;
      }
      setErrorApi(mensajeDeError(error));
    } finally {
      setCargando(false);
    }
  };

  const handleSalir = async () => {
    try {
      await cerrarSesionApi();
    } catch {
      // Aunque falle la API, la sesión local se borra igual.
    }
    await signOut();
  };

  return (
    <Screen scrollable keyboardAvoiding>
      <AppHeader
        title="Cambiar clave"
        subtitle={debeCambiar ? 'Debes crear una clave nueva para continuar' : 'Actualiza tu clave de acceso'}
        showBack={!debeCambiar}
      />

      <AppCard style={styles.card}>
        {debeCambiar ? (
          <NoticeBox
            variant="warning"
            message="Entraste con una clave temporal. Por seguridad, crea tu nueva clave ahora."
          />
        ) : null}

        {exito ? <NoticeBox variant="success" message={exito} /> : null}

        {!debeCambiar ? (
          <AppInput
            label="Clave actual"
            placeholder="Tu clave actual"
            value={form.actual}
            onChangeText={cambiar('actual')}
            error={errores.actual}
            secureTextEntry
            autoCapitalize="none"
          />
        ) : null}

        <AppInput
          label="Clave nueva"
          placeholder={`Mínimo ${CLAVE_MIN_LENGTH} caracteres`}
          value={form.nueva}
          onChangeText={cambiar('nueva')}
          error={errores.nueva}
          isValid={form.nueva.length >= CLAVE_MIN_LENGTH}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
        />

        <AppInput
          label="Confirmar clave nueva"
          placeholder="Repite la clave nueva"
          value={form.confirmacion}
          onChangeText={cambiar('confirmacion')}
          error={errores.confirmacion}
          isValid={form.confirmacion.length > 0 && form.confirmacion === form.nueva}
          secureTextEntry
          autoCapitalize="none"
        />

        {errorApi ? <ErrorMessage title="No se pudo cambiar la clave" message={errorApi} compact /> : null}

        <AppButton title="Guardar clave nueva" loading={cargando} onPress={() => void handleGuardar()} />

        {debeCambiar ? (
          <TextLink label="Cerrar sesión" disabled={cargando} onPress={() => void handleSalir()} />
        ) : exito ? (
          <AppButton title="Volver a mi cuenta" variant="secondary" onPress={() => router.back()} />
        ) : null}
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
});
