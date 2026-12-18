
export const ESTADOS_REGISTRO = [
  'ACTIVO',
  'ELIMINADO'
] as const;

export type EstadoRegistro = typeof ESTADOS_REGISTRO[number];
