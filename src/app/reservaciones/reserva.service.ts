import { Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { MANEJAR_VALIDACION_FORMULARIO } from '../core/services/error-handler.service';
import {
  DestinoReserva, ESTADOS_RESERVA, ReservaActualizarRequest, ReservaRequest, ReservaResponse
} from '../core/models/reserva.model';

@Injectable({ providedIn: 'root' })
export class ReservaService {

  private readonly baseUrl = `${environment.authUrl}/api/reservas`;

  constructor(private http: HttpClient) { }

  listar(): Observable<ReservaResponse[]> {
    return this.http.get<ReservaResponse[]>(this.baseUrl);
  }

  obtenerPorId(id: number): Observable<ReservaResponse> {
    return this.http.get<ReservaResponse>(`${this.baseUrl}/${id}`);
  }

  registrar(request: ReservaRequest): Observable<ReservaResponse> {
    return this.http.post<ReservaResponse>(this.baseUrl, request, {
      context: new HttpContext().set(MANEJAR_VALIDACION_FORMULARIO, true)
    });
  }

  actualizar(id: number, request: ReservaActualizarRequest): Observable<ReservaResponse> {
    return this.http.put<ReservaResponse>(`${this.baseUrl}/${id}`, request, {
      context: new HttpContext().set(MANEJAR_VALIDACION_FORMULARIO, true)
    });
  }

  cambiarEstado(id: number, destino: DestinoReserva): Observable<ReservaResponse> {
    return this.http.patch<ReservaResponse>(
      `${this.baseUrl}/${id}/estado/${ESTADOS_RESERVA[destino]}`, null
    );
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
