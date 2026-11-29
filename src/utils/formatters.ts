/**
 * Utilidades ligeras de formato compartidas por los módulos de FactuRD.
 *
 * Nota: Si agregas una utilidad nueva aquí, avisa al equipo para evitar duplicación.
 */

/**
 * Formatea un monto en pesos dominicanos (DOP / RD$).
 */
export function formatCurrencyDOP(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat('es-DO', {
      style: 'currency',
      currency: 'DOP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeAmount);
  } catch {
    return `RD$ ${safeAmount.toFixed(2)}`;
  }
}

/**
 * Formatea un número entero de forma legible.
 */
export function formatCount(value: number): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('es-DO').format(safeValue);
}
