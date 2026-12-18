import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { finalize, forkJoin, Observable } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import {
  DestinoReserva, ESTADO_RESERVA_LABELS, ReservaResponse
} from '../../core/models/reserva.model';
import { HabitacionService } from '../../habitaciones/habitacion.service';
import { HuespedService } from '../../huespedes/huesped.service';
import { ReservaService } from '../reserva.service';
import { ReservaDialogData, ReservaFormComponent } from '../reserva-form/reserva-form.component';

@Component({
  selector: 'app-reserva-list',
  standalone: false,
  templateUrl: './reserva-list.component.html',
  styleUrl: './reserva-list.component.scss'
})
export class ReservaListComponent implements OnInit {

  readonly columnas = ['id', 'huesped', 'habitacion', 'entrada', 'salida', 'total', 'estado', 'acciones'];
  reservas: ReservaResponse[] = [];
  esAdmin = false;
  cargando = false;
  procesando = false;
  errorCarga = false;

  constructor(
    private reservaService: ReservaService,
    private huespedService: HuespedService,
    private habitacionService: HabitacionService,
    private authService: AuthService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.esAdmin = this.authService.isAdmin();
    this.buscar();
  }

  buscar(): void {
    this.cargando = true;
    this.errorCarga = false;
    this.reservaService.listar()
      .pipe(finalize(() => this.cargando = false))
      .subscribe({
        next: data => this.reservas = data,
        error: () => this.errorCarga = true
      });
  }

  nueva(): void {
    this.procesar(forkJoin({
      huespedes: this.huespedService.listar(),
      habitaciones: this.habitacionService.listar()
    }), ({ huespedes, habitaciones }) => {
      const activos = huespedes.filter(h => h.estadoRegistro === 'ACTIVO');
      const disponibles = habitaciones.filter(h =>
        h.estadoRegistro === 'ACTIVO' && h.estado === 'DISPONIBLE'
      );

      if (!activos.length || !disponibles.length) {
        this.mostrarMensaje(!activos.length
          ? 'Registra un huésped antes de reservar.'
          : 'No hay habitaciones disponibles.');
        return;
      }

      this.abrir({ reserva: null, soloLectura: false, huespedes: activos, habitaciones: disponibles });
    });
  }

  consultar(id: number, editar = false): void {
    this.procesar(this.reservaService.obtenerPorId(id), reserva => {
      const soloLectura = !editar || !this.esVigente(reserva);
      this.abrir({ reserva, soloLectura, huespedes: [], habitaciones: [] });
    });
  }

  private abrir(data: ReservaDialogData): void {
    const ref = this.dialog.open(ReservaFormComponent, { width: '660px', maxWidth: '95vw', data });
    ref.afterClosed().subscribe(guardado => {
      if (guardado) this.buscar();
    });
  }

  esVigente(reserva: ReservaResponse): boolean {
    return reserva.estado === 'CONFIRMADA' || reserva.estado === 'EN_CURSO';
  }

  etiquetaEstado(reserva: ReservaResponse): string {
    return ESTADO_RESERVA_LABELS[reserva.estado];
  }

  cambiarEstado(reserva: ReservaResponse, destino: DestinoReserva): void {
    if (this.procesando) return;
    const origen = destino === 'FINALIZADA' ? 'EN_CURSO' : 'CONFIRMADA';
    if (reserva.estado !== origen) return;

    const accion = {
      EN_CURSO: 'Realizar check-in',
      FINALIZADA: 'Realizar check-out',
      CANCELADA: 'Cancelar'
    }[destino];

    if (!confirm(`¿${accion} para la reserva #${reserva.id}, habitación ${reserva.habitacion.numero}?`)) return;

    this.procesar(this.reservaService.cambiarEstado(reserva.id, destino), actualizada => {
      this.mostrarMensaje(`Reserva #${actualizada.id}: ${this.etiquetaEstado(actualizada)}`);
      this.buscar();
    });
  }

  eliminar(reserva: ReservaResponse): void {
    if (this.procesando || !this.authService.isAdmin() ||
        (reserva.estado !== 'FINALIZADA' && reserva.estado !== 'CANCELADA')) return;
    if (!confirm(`¿Eliminar la reserva #${reserva.id} del listado? Se conservará en los reportes.`)) return;

    this.procesar(this.reservaService.eliminar(reserva.id), () => {
      this.mostrarMensaje('Reserva eliminada correctamente');
      this.buscar();
    });
  }

  private procesar<T>(operacion: Observable<T>, resultado: (data: T) => void): void {
    if (this.procesando) return;
    this.procesando = true;
    operacion.pipe(finalize(() => this.procesando = false)).subscribe({
      next: resultado,
      error: (error: HttpErrorResponse) => {
        if (error.status === 404 || error.status === 409) this.buscar();
      }
    });
  }

  private mostrarMensaje(mensaje: string): void {
    this.snackBar.open(mensaje, 'Cerrar', { duration: 3500 });
  }
}
