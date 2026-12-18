import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { finalize, Observable } from 'rxjs';
import { EstadoManual, HabitacionResponse } from '../../core/models/habitacion.model';
import { AuthService } from '../../core/services/auth.service';
import { HabitacionService } from '../habitacion.service';
import { HabitacionDialogData, HabitacionFormComponent } from '../habitacion-form/habitacion-form.component';

@Component({
  selector: 'app-habitacion-list',
  standalone: false,
  templateUrl: './habitacion-list.component.html',
  styleUrl: './habitacion-list.component.scss'
})
export class HabitacionListComponent implements OnInit {

  readonly columnas = ['numero', 'tipo', 'precio', 'capacidad', 'estado', 'acciones'];
  readonly estadosManuales: EstadoManual[] = ['DISPONIBLE', 'LIMPIEZA', 'MANTENIMIENTO'];
  habitaciones: HabitacionResponse[] = [];
  esAdmin = false;
  cargando = false;
  errorCarga = false;
  procesando = false;

  constructor(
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
    this.habitacionService.listar()
      .pipe(finalize(() => this.cargando = false))
      .subscribe({
        next: data => this.habitaciones = data,
        error: () => this.errorCarga = true
      });
  }

  abrirFormulario(id?: number, soloLectura = false): void {
    if (this.procesando || (!soloLectura && !this.authService.isAdmin())) return;

    if (id === undefined) {
      this.mostrarDialogo({ habitacion: null, soloLectura: false });
      return;
    }

    this.procesando = true;
    this.habitacionService.obtenerPorId(id)
      .pipe(finalize(() => this.procesando = false))
      .subscribe({
        next: habitacion => this.mostrarDialogo({ habitacion, soloLectura }),
        error: (error: HttpErrorResponse) => {
          if (error.status === 404) this.buscar();
        }
      });
  }

  private mostrarDialogo(data: HabitacionDialogData): void {
    const ref = this.dialog.open(HabitacionFormComponent, {
      width: '600px',
      maxWidth: '95vw',
      data
    });

    ref.afterClosed().subscribe(guardado => {
      if (guardado) this.buscar();
    });
  }

  cambiarEstado(habitacion: HabitacionResponse, destino: EstadoManual): void {
    if (!this.puedeModificarEstado(habitacion) || destino === habitacion.estado) return;
    if (!confirm(`¿Cambiar la habitación ${habitacion.numero} a ${destino.toLowerCase()}?`)) return;

    this.ejecutar(
      this.habitacionService.cambiarEstado(habitacion.id, destino),
      'Estado actualizado correctamente'
    );
  }

  eliminar(habitacion: HabitacionResponse): void {
    if (!this.puedeModificarEstado(habitacion)) return;
    if (!confirm(`¿Eliminar la habitación ${habitacion.numero}?`)) return;

    this.ejecutar(this.habitacionService.eliminar(habitacion.id), 'Habitación eliminada correctamente');
  }

  private puedeModificarEstado(habitacion: HabitacionResponse): boolean {
    return !this.procesando && this.authService.isAdmin() && habitacion.estado !== 'OCUPADA';
  }

  private ejecutar(operacion: Observable<void>, mensaje: string): void {
    this.procesando = true;
    operacion.pipe(finalize(() => this.procesando = false)).subscribe({
      next: () => {
        this.snackBar.open(mensaje, 'Cerrar', { duration: 3000 });
        this.buscar();
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 409 || error.status === 404) this.buscar();
      }
    });
  }
}
