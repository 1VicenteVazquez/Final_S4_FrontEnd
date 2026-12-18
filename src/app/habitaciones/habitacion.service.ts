import { Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  ESTADOS_HABITACION, EstadoManual, HabitacionRequest, HabitacionResponse
} from '../core/models/habitacion.model';
import { MANEJAR_VALIDACION_FORMULARIO } from '../core/services/error-handler.service';

@Injectable({ providedIn: 'root' })
export class HabitacionService {

  private readonly baseUrl = `${environment.authUrl}/api/habitaciones`;

  constructor(private http: HttpClient) { }

  listar(): Observable<HabitacionResponse[]> {
    return this.http.get<HabitacionResponse[]>(this.baseUrl);
  }

  obtenerPorId(id: number): Observable<HabitacionResponse> {
    return this.http.get<HabitacionResponse>(`${this.baseUrl}/${id}`);
  }

  registrar(request: HabitacionRequest): Observable<HabitacionResponse> {
    return this.http.post<HabitacionResponse>(this.baseUrl, request, {
      context: new HttpContext().set(MANEJAR_VALIDACION_FORMULARIO, true)
    });
  }

  actualizar(id: number, request: HabitacionRequest): Observable<HabitacionResponse> {
    return this.http.put<HabitacionResponse>(`${this.baseUrl}/${id}`, request, {
      context: new HttpContext().set(MANEJAR_VALIDACION_FORMULARIO, true)
    });
  }

  cambiarEstado(id: number, estado: EstadoManual): Observable<void> {
    return this.http.patch<void>(
      `${this.baseUrl}/${id}/estado/${ESTADOS_HABITACION[estado]}`, null
    );
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
