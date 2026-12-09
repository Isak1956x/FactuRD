import type {
  CreateClienteRequest,
  CreateProductoRequest,
  TasaItbis,
} from '../types';

const VALID_ITBIS_RATES: readonly number[] = [0, 16, 18];

/**
 * Limpia guiones y espacios de un RNC o Cédula.
 */
export function normalizeRnc(value: string): string {
  return value.replace(/[\s-]/g, '').trim();
}

/**
 * Valida que el RNC (9 dígitos) o Cédula (11 dígitos) tenga formato numérico válido.
 */
export function isValidRncOrCedula(value: string): boolean {
  const clean = normalizeRnc(value);
  return /^\d{9}$/.test(clean) || /^\d{11}$/.test(clean);
}

export function validateClienteForm(
  data: CreateClienteRequest,
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!data.nombre.trim()) {
    errors.nombre = 'El nombre o razón social es requerido.';
  }

  const cleanRnc = normalizeRnc(data.rnc);
  if (!cleanRnc) {
    errors.rnc = 'El RNC o cédula es requerido.';
  } else if (!isValidRncOrCedula(cleanRnc)) {
    errors.rnc = 'Debe tener 9 dígitos (RNC) u 11 dígitos (Cédula).';
  }

  if (data.correo && data.correo.trim()) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.correo.trim())) {
      errors.correo = 'El correo electrónico no es válido.';
    }
  }

  return errors;
}

export function validateProductoForm(
  data: CreateProductoRequest,
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!data.nombre.trim()) {
    errors.nombre = 'El nombre del producto o servicio es requerido.';
  }

  if (typeof data.precio !== 'number' || Number.isNaN(data.precio) || data.precio < 0) {
    errors.precio = 'El precio es obligatorio (>= 0, sin ITBIS).';
  }

  if (!VALID_ITBIS_RATES.includes(data.tasa_itbis as TasaItbis)) {
    errors.tasa_itbis = 'La tasa de ITBIS debe ser 0%, 16% o 18%.';
  }

  if (data.bien_servicio !== 1 && data.bien_servicio !== 2) {
    errors.bien_servicio = 'Selecciona si es Producto (Bien) o Servicio.';
  }

  return errors;
}
