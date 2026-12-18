import { EstadoRegistro } from './estado-registro.model';
import { HabitacionResponse } from './habitacion.model';
import { HuespedResponse } from './huesped.model';

export const ESTADOS_RESERVA = {
  CONFIRMADA: 1,
  EN_CURSO: 2,
  FINALIZADA: 3,
  CANCELADA: 4
} as const;

export type EstadoReserva = keyof typeof ESTADOS_RESERVA;
export type DestinoReserva = Exclude<EstadoReserva, 'CONFIRMADA'>;

export const ESTADO_RESERVA_LABELS: Record<EstadoReserva, string> = {
  CONFIRMADA: 'Confirmada',
  EN_CURSO: 'En curso',
  FINALIZADA: 'Finalizada',
  CANCELADA: 'Cancelada'
};

export interface ReservaActualizarRequest {
  fechaEntrada: string;
  fechaSalida: string;
}

export interface ReservaRequest extends ReservaActualizarRequest {
  idHuesped: number;
  idHabitacion: number;
  numeroPersonas: number;
}

export interface ReservaResponse extends ReservaActualizarRequest {
  id: number;
  huesped: HuespedResponse;
  habitacion: HabitacionResponse;
  numeroPersonas: number;
  precioNoche: number;
  precioTotal: number;
  estado: EstadoReserva;
  estadoRegistro: EstadoRegistro;
}
