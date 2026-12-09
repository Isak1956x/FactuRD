import { useEffect, useRef } from 'react';

import { useAuth } from '@/hooks';

import {
  cargarBanderaCambioClave,
  marcarDebeCambiarClave,
  useBanderaCambioClave,
} from '../services/passwordChangeFlag';
import { dejarAvisoParaLogin, hayAvisoPendiente } from '../services/sessionNotice';

/**
 * Le dice al navegador raíz qué grupo de pantallas puede mostrar:
 * - `estaListo`: ya se leyó la sesión guardada en el teléfono.
 * - `conSesion`: hay token guardado.
 * - `debeCambiarClave`: entró con clave temporal y debe cambiarla primero.
 *
 * Cuando la API responde 401, `AuthContext` borra la sesión; aquí se detecta
 * ese cambio para avisarle al usuario en el login que su sesión expiró.
 */
export function useSessionGuard() {
  const { status } = useAuth();
  const { cargado, debeCambiar } = useBanderaCambioClave();
  const estadoAnterior = useRef(status);

  useEffect(() => {
    void cargarBanderaCambioClave();
  }, []);

  useEffect(() => {
    const antes = estadoAnterior.current;
    estadoAnterior.current = status;

    if (status !== 'unauthenticated') return;

    // Sin sesión no tiene sentido la obligación de cambiar la clave.
    void marcarDebeCambiarClave(false);

    // Pasó de "con sesión" a "sin sesión" sin que el usuario pulsara cerrar sesión: token vencido (401).
    if (antes === 'authenticated' && !hayAvisoPendiente()) {
      dejarAvisoParaLogin('Tu sesión expiró. Inicia sesión nuevamente.');
    }
  }, [status]);

  const conSesion = status === 'authenticated';

  return {
    estaListo: status !== 'loading' && cargado,
    conSesion,
    debeCambiarClave: conSesion && debeCambiar,
  };
}
