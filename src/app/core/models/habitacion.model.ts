import { EstadoRegistro } from './estado-registro.model';

export const TIPOS_HABITACION = ['SENCILLA', 'DOBLE', 'SUITE'] as const;
export type TipoHabitacion = typeof TIPOS_HABITACION[number];

export const ESTADOS_HABITACION = {
  DISPONIBLE: 1,
  OCUPADA: 2,
  LIMPIEZA: 3,
  MANTENIMIENTO: 4
} as const;

export type EstadoHabitacion = keyof typeof ESTADOS_HABITACION;
export type EstadoManual = Exclude<EstadoHabitacion, 'OCUPADA'>;

export interface HabitacionRequest {
  numero: number;
  tipo: TipoHabitacion;
  precio: number;
  capacidad: number;
}

export interface HabitacionResponse extends HabitacionRequest {
  id: number;
  estado: EstadoHabitacion;
  estadoRegistro: EstadoRegistro;
}
