import { useCallback } from 'react';

import { useAuth } from '@/hooks';

import { iniciarSesion } from '../services/authService';
import { marcarDebeCambiarClave } from '../services/passwordChangeFlag';
import { limpiarCorreo } from '../utils/validation';

/**
 * Inicia sesión y guarda todo lo necesario:
 * 1. Llama a POST /auth/login.
 * 2. Guarda si debe cambiar la clave (clave temporal).
 * 3. Guarda el token y el resumen del usuario con `signIn` (Expo SecureStore).
 * Después de esto, el navegador raíz cambia solo de pantalla.
 */
export function useLogin() {
  const { signIn } = useAuth();

  return useCallback(
    async (correo: string, clave: string) => {
      const respuesta = await iniciarSesion({ correo: limpiarCorreo(correo), clave });
      const usuario = respuesta.usuario;

      await marcarDebeCambiarClave(Boolean(respuesta.debe_cambiar_clave));
      await signIn(respuesta.token, {
        id: usuario?.id,
        name: usuario ? `${usuario.nombre} ${usuario.apellido}`.trim() : undefined,
        email: usuario?.correo ?? limpiarCorreo(correo),
      });

      return respuesta;
    },
    [signIn],
  );
}
