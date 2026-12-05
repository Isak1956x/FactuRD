/**
 * Aviso de una sola vez para la pantalla de login.
 * Ej.: el mensaje de despedida del logout o "Tu sesión expiró".
 * Vive solo en memoria: el login lo lee al abrirse y luego lo borra.
 */
let avisoPendiente: string | null = null;

export function dejarAvisoParaLogin(mensaje: string): void {
  avisoPendiente = mensaje;
}

export function hayAvisoPendiente(): boolean {
  return avisoPendiente !== null;
}

export function verAvisoParaLogin(): string | null {
  return avisoPendiente;
}

export function limpiarAvisoParaLogin(): void {
  avisoPendiente = null;
}
