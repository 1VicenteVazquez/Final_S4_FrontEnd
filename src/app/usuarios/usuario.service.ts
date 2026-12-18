import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient, HttpContext } from '@angular/common/http';
import { UsuarioRequest, UsuarioResponse } from '../core/models/usuario.model';
import { Observable } from 'rxjs';
import { MANEJAR_VALIDACION_FORMULARIO } from '../core/services/error-handler.service';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  // El Gateway expone usuarios en /api/usuarios y reescribe la ruta al controlador de Auth.
  private readonly baseUrl = `${environment.authUrl}/api/usuarios`;

  constructor(private http: HttpClient) { }

  listar(): Observable<UsuarioResponse[]> {
    return this.http.get<UsuarioResponse[]>(this.baseUrl);
  }

  registrar(request: UsuarioRequest): Observable<UsuarioResponse> {
    return this.http.post<UsuarioResponse>(this.baseUrl, request, {
      context: new HttpContext().set(MANEJAR_VALIDACION_FORMULARIO, true)
    });
  }

  actualizar(id: number, request: UsuarioRequest): Observable<UsuarioResponse> {
    return this.http.put<UsuarioResponse>(`${this.baseUrl}/${id}`, request, {
      context: new HttpContext().set(MANEJAR_VALIDACION_FORMULARIO, true)
    });
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
