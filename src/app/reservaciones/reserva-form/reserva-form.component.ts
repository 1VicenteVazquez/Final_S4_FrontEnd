import { Component, Inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { finalize, Observable } from 'rxjs';
import { HuespedResponse } from '../../core/models/huesped.model';
import { HabitacionResponse } from '../../core/models/habitacion.model';
import { ESTADO_RESERVA_LABELS, ReservaResponse } from '../../core/models/reserva.model';
import { ErrorHandlerService } from '../../core/services/error-handler.service';
import { ReservaService } from '../reserva.service';

export interface ReservaDialogData {
  reserva: ReservaResponse | null;
  soloLectura: boolean;
  huespedes: HuespedResponse[];
  habitaciones: HabitacionResponse[];
}

@Component({
  selector: 'app-reserva-form',
  standalone: false,
  templateUrl: './reserva-form.component.html',
  styleUrl: './reserva-form.component.scss'
})
export class ReservaFormComponent {

  readonly form;
  readonly estados = ESTADO_RESERVA_LABELS;
  guardando = false;
  capacidad?: number;

  constructor(
    fb: FormBuilder,
    private reservaService: ReservaService,
    private errorHandlerService: ErrorHandlerService,
    private snackBar: MatSnackBar,
    private dialogRef: MatDialogRef<ReservaFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ReservaDialogData
  ) {
    const reserva = data.reserva;
    const fecha = [Validators.required, Validators.pattern(/^\d{4}-\d{2}-\d{2}$/)];
    this.form = fb.group({
      idHuesped: fb.control<number | null>(reserva?.huesped.id ?? null, Validators.required),
      idHabitacion: fb.control<number | null>(reserva?.habitacion.id ?? null, Validators.required),
      numeroPersonas: fb.control<number | null>(reserva?.numeroPersonas ?? 1, [
        Validators.required, Validators.min(1), Validators.pattern(/^[0-9]+$/)
      ]),
      fechaEntrada: fb.nonNullable.control(reserva?.fechaEntrada ?? '', fecha),
      fechaSalida: fb.nonNullable.control(reserva?.fechaSalida ?? '', fecha)
    }, {
      validators: (grupo: AbstractControl) => {
        const entrada = grupo.get('fechaEntrada')?.value;
        const salida = grupo.get('fechaSalida')?.value;
        return entrada && salida && entrada >= salida ? { ordenFechas: true } : null;
      }
    });

    if (reserva) {
      this.form.controls.idHuesped.disable();
      this.form.controls.idHabitacion.disable();
      this.form.controls.numeroPersonas.disable();
      if (reserva.estado !== 'CONFIRMADA') this.form.controls.fechaEntrada.disable();
    }
    if (data.soloLectura) this.form.disable();
  }

  seleccionarHabitacion(id: number): void {
    this.capacidad = this.data.habitaciones.find(h => h.id === id)?.capacidad;
  }

  guardar(): void {
    if (this.guardando || this.data.soloLectura) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { idHuesped, idHabitacion, numeroPersonas, fechaEntrada, fechaSalida } = this.form.getRawValue();
    const reserva = this.data.reserva;
    let operacion: Observable<ReservaResponse>;

    if (reserva) {
      if (reserva.estado !== 'CONFIRMADA' && reserva.estado !== 'EN_CURSO') return;
      operacion = this.reservaService.actualizar(reserva.id, {
        fechaEntrada: reserva.estado === 'EN_CURSO' ? reserva.fechaEntrada : fechaEntrada,
        fechaSalida
      });
    } else {
      if (idHuesped === null || idHabitacion === null || numeroPersonas === null) return;
      operacion = this.reservaService.registrar({
        idHuesped, idHabitacion, numeroPersonas, fechaEntrada, fechaSalida
      });
    }

    this.guardando = true;
    this.dialogRef.disableClose = true;
    operacion.pipe(finalize(() => {
      this.guardando = false;
      this.dialogRef.disableClose = false;
    })).subscribe({
      next: guardada => {
        this.dialogRef.close(true);
        const accion = reserva ? 'actualizada' : 'registrada';
        this.snackBar.open(`Reserva #${guardada.id} ${accion}`, 'Cerrar', { duration: 3000 });
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 400) {
          this.errorHandlerService.manejarErroresFormulario(error, this.form);
        } else if (error.status === 401) {
          this.dialogRef.close(false);
        } else if (error.status !== 403) {
          this.errorHandlerService.manejarError(error);
        }
      }
    });
  }
}
