import { Component, DestroyRef, Input, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, map, Observable } from 'rxjs';
import {
  ESTADOS_RESERVA, ESTADO_RESERVA_LABELS, EstadoReserva, ReservaResponse
} from '../../core/models/reserva.model';
import { ReporteService } from '../reporte.service';

interface GrupoReservas {
  titulo: string;
  reservas: ReservaResponse[];
}

@Component({
  selector: 'app-reporte-list',
  standalone: false,
  templateUrl: './reporte-list.component.html',
  styleUrl: './reporte-list.component.scss'
})
export class ReporteListComponent implements OnInit {

  @Input({ required: true }) tipo!: 'historico' | 'por-estado';

  readonly columnas = [
    'id', 'huesped', 'habitacion', 'entrada', 'salida', 'personas',
    'precioNoche', 'total', 'estado', 'registro'
  ];
  grupos: GrupoReservas[] = [];
  cargando = false;
  errorCarga = false;

  constructor(
    private reporteService: ReporteService,
    private destroyRef: DestroyRef
  ) { }

  ngOnInit(): void {
    this.buscar();
  }

  buscar(): void {
    this.cargando = true;
    this.errorCarga = false;

    this.obtenerGrupos().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.cargando = false)
    ).subscribe({
      next: grupos => this.grupos = grupos,
      error: () => this.errorCarga = true
    });
  }

  private obtenerGrupos(): Observable<GrupoReservas[]> {
    if (this.tipo === 'historico') {
      return this.reporteService.obtenerHistorico().pipe(
        map(reservas => [{ titulo: 'Todas las reservas', reservas }])
      );
    }

    const estados = Object.keys(ESTADOS_RESERVA) as EstadoReserva[];
    return this.reporteService.obtenerReservasPorEstado().pipe(
      map(({ reservasPorEstado }) => estados.map(estado => ({
        titulo: ESTADO_RESERVA_LABELS[estado],
        reservas: reservasPorEstado[estado]
      })))
    );
  }

  etiquetaEstado(estado: EstadoReserva): string {
    return ESTADO_RESERVA_LABELS[estado];
  }
}
