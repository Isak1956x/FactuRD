/**
 * Tokens centrales del sistema de diseño de FactuRD.
 *
 * REGLA DEL EQUIPO:
 * - Ningún integrante debe inventar colores, espaciados o radios en sus pantallas.
 * - Cualquier cambio global debe coordinarse con el capitán.
 * - Paleta alineada con la Guía de Trabajo y Figma ("Design System").
 */

export const colors = {
  /** Azul oscuro principal (encabezados, títulos de alto contraste) */
  navy: '#14213D',
  /** Azul de acción (botones primarios, enlaces, estados activos) */
  primary: '#2563EB',
  /** Turquesa de acento (indicadores, badges, detalles visuales) */
  accent: '#0EA5A4',
  /** Fondo general de pantallas */
  background: '#F4F7FB',
  /** Superficie de tarjetas, modales e inputs */
  white: '#FFFFFF',
  /** Texto principal */
  text: '#243247',
  /** Texto secundario, placeholders y subtítulos */
  muted: '#64748B',
  /** Estados de éxito / comprobante aceptado */
  success: '#15803D',
  /** Estados de advertencia / comprobante pendiente */
  warning: '#B45309',
  /** Estados de error / comprobante rechazado */
  danger: '#DC2626',

  // Derivados semánticos suaves del mismo sistema visual
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  primarySoft: '#EFF6FF',
  accentSoft: '#CCFBF1',
  successSoft: '#DCFCE7',
  warningSoft: '#FEF3C7',
  dangerSoft: '#FEE2E2',
  navySoft: '#E2E8F0',
} as const;

export const darkColors = {
  navy: '#F8FAFC',
  primary: '#3B82F6',
  accent: '#14B8A6',
  background: '#0F172A',
  white: '#1E293B',
  text: '#E2E8F0',
  muted: '#94A3B8',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
  border: '#334155',
  borderStrong: '#475569',
  primarySoft: '#1E3A8A',
  accentSoft: '#134E4A',
  successSoft: '#14532D',
  warningSoft: '#78350F',
  dangerSoft: '#7F1D1D',
  navySoft: '#334155',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  full: 999,
} as const;

export const shadows = {
  card: {
    shadowColor: colors.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  subtle: {
    shadowColor: colors.navy,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
} as const;

export type AppColor = keyof typeof colors;
export type AppSpacing = keyof typeof spacing;
export type AppRadius = keyof typeof radius;
