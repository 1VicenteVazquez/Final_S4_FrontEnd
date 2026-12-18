import { EstadoReserva, ReservaResponse } from './reserva.model';

export interface ReservasPorEstadoResponse {
  reservasPorEstado: Record<EstadoReserva, ReservaResponse[]>;
}
