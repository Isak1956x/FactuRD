import { useEffect, useState } from 'react';

/**
 * Cuenta regresiva en segundos. Se usa para bloquear el botón
 * cuando la API responde 429 y pide esperar antes de volver a intentar.
 */
export function useCuentaRegresiva() {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    if (segundos <= 0) return;
    const id = setTimeout(() => setSegundos((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [segundos]);

  return {
    segundosRestantes: segundos,
    estaEsperando: segundos > 0,
    iniciar: (s: number) => setSegundos(Math.max(0, Math.ceil(s))),
  };
}
