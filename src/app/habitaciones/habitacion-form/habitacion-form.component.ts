import { Component, Inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { finalize } from 'rxjs';
import {
  HabitacionResponse, TipoHabitacion, TIPOS_HABITACION
} from '../../core/models/habitacion.model';
import { ErrorHandlerService } from '../../core/services/error-handler.service';
import { HabitacionService } from '../habitacion.service';

export interface HabitacionDialogData {
  habitacion: HabitacionResponse | null;
  soloLectura: boolean;
}

@Component({
  selector: 'app-habitacion-form',
  standalone: false,
  templateUrl: './habitacion-form.component.html',
  styleUrl: './habitacion-form.component.scss'
})
export class HabitacionFormComponent {

  readonly tipos = TIPOS_HABITACION;
  readonly form;
  guardando = false;

  constructor(
    fb: FormBuilder,
    private habitacionService: HabitacionService,
    private errorHandlerService: ErrorHandlerService,
    private snackBar: MatSnackBar,
    private dialogRef: MatDialogRef<HabitacionFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: HabitacionDialogData
  ) {
    const habitacion = data.habitacion;
    const enteroPositivo = [
      Validators.required, Validators.min(1), Validators.max(2147483647),
      Validators.pattern(/^[0-9]+$/)
    ];

    this.form = fb.group({
      numero: fb.control<number | null>(habitacion?.numero ?? null, enteroPositivo),
      tipo: fb.control<TipoHabitacion | null>(habitacion?.tipo ?? null, Validators.required),
      precio: fb.control<number | null>(habitacion?.precio ?? null, [
        Validators.required, Validators.min(0.01),
        Validators.pattern(/^[0-9]{1,10}(\.[0-9]{1,2})?$/)
      ]),
      capacidad: fb.control<number | null>(habitacion?.capacidad ?? null, enteroPositivo)
    });

    if (data.soloLectura) this.form.disable();
  }

  guardar(): void {
    if (this.guardando || this.data.soloLectura) return;

    const { numero, tipo, precio, capacidad } = this.form.getRawValue();
    if (this.form.invalid || numero === null || tipo === null ||
        precio === null || capacidad === null) {
      this.form.markAllAsTouched();
      return;
    }

    const request = { numero, tipo, precio, capacidad };
    const habitacion = this.data.habitacion;
    const operacion = habitacion
      ? this.habitacionService.actualizar(habitacion.id, request)
      : this.habitacionService.registrar(request);

    this.guardando = true;
    this.dialogRef.disableClose = true;
    operacion.pipe(finalize(() => {
      this.guardando = false;
      this.dialogRef.disableClose = false;
    })).subscribe({
      next: () => {
        this.dialogRef.close(true);
        const mensaje = habitacion ? 'Habitación actualizada' : 'Habitación registrada';
        this.snackBar.open(mensaje, 'Cerrar', { duration: 3000 });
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
