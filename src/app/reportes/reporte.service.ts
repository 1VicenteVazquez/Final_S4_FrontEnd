import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ReservaResponse } from '../core/models/reserva.model';
import { ReservasPorEstadoResponse } from '../core/models/reporte.model';

@Injectable({ providedIn: 'root' })
export class ReporteService {

  private readonly baseUrl = `${environment.authUrl}/api/reservas/reportes`;

  constructor(private http: HttpClient) { }

  obtenerHistorico(): Observable<ReservaResponse[]> {
    return this.http.get<ReservaResponse[]>(`${this.baseUrl}/historico`);
  }

  obtenerReservasPorEstado(): Observable<ReservasPorEstadoResponse> {
    return this.http.get<ReservasPorEstadoResponse>(`${this.baseUrl}/por-estado`);
  }
}
