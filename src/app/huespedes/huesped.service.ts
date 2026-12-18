import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient, HttpContext } from '@angular/common/http';
import { HuespedRequest, HuespedResponse } from '../core/models/huesped.model';
import { Observable } from 'rxjs';
import { MANEJAR_VALIDACION_FORMULARIO } from '../core/services/error-handler.service';

@Injectable({
  providedIn: 'root'
})
export class HuespedService {

  private readonly baseUrl = `${environment.authUrl}/api/huespedes`;

  constructor(private http: HttpClient) { }

  listar(): Observable<HuespedResponse[]> {
    return this.http.get<HuespedResponse[]>(this.baseUrl);
  }

  obtenerPorId(id: number): Observable<HuespedResponse> {
    return this.http.get<HuespedResponse>(`${this.baseUrl}/${id}`);
  }

  registrar(request: HuespedRequest): Observable<HuespedResponse> {
    return this.http.post<HuespedResponse>(this.baseUrl, request, {
      context: new HttpContext().set(MANEJAR_VALIDACION_FORMULARIO, true)
    });
  }

  actualizar(id: number, request: HuespedRequest): Observable<HuespedResponse> {
    return this.http.put<HuespedResponse>(`${this.baseUrl}/${id}`, request, {
      context: new HttpContext().set(MANEJAR_VALIDACION_FORMULARIO, true)
    });
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
