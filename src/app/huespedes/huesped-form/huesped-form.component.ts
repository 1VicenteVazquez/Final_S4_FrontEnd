import { HttpErrorResponse } from '@angular/common/http';
import { Component, Inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { finalize } from 'rxjs';
import { HuespedRequest, HuespedResponse } from '../../core/models/huesped.model';
import { ErrorHandlerService } from '../../core/services/error-handler.service';
import { HuespedService } from '../huesped.service';

@Component({
  selector: 'app-huesped-form',
  standalone: false,
  templateUrl: './huesped-form.component.html',
  styleUrl: './huesped-form.component.scss'
})
export class HuespedFormComponent {

  guardando = false;
  readonly form;
  readonly tiposDocumento = [
    { id: 'INE', label: 'INE' },
    { id: 'LICENCIA', label: 'Licencia de conducir' },
    { id: 'PASAPORTE', label: 'Pasaporte' }
  ];

  constructor(
    fb: FormBuilder,
    private huespedService: HuespedService,
    private errorHandlerService: ErrorHandlerService,
    private snackBar: MatSnackBar,
    private dialogRef: MatDialogRef<HuespedFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: HuespedResponse | null
  ) {
    const nombre = [Validators.required, Validators.minLength(2), Validators.maxLength(50)];

    this.form = fb.nonNullable.group({
      nombre: [data?.nombre ?? '', nombre],
      apellidoPaterno: [data?.apellidoPaterno ?? '', nombre],
      apellidoMaterno: [data?.apellidoMaterno ?? '', nombre],
      email: [data?.email ?? '', [
        Validators.required, Validators.email, Validators.maxLength(254),
        Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
      ]],
      telefono: [data?.telefono ?? '', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      tipoDocumento: [data?.tipoDocumento ?? '', Validators.required],
      numeroDocumento: [data?.numeroDocumento ?? '', [
        Validators.required, Validators.minLength(8), Validators.maxLength(20)
      ]],
      nacionalidad: [data?.nacionalidad ?? '', [Validators.required, Validators.maxLength(100)]]
    });
  }

  guardar(): void {
    if (this.guardando) return;

    for (const control of Object.values(this.form.controls)) {
      const valor = control.value.trim();
      if (valor !== control.value) control.setValue(valor);
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const request: HuespedRequest = this.form.getRawValue();
    request.email = request.email.toLowerCase();

    this.guardando = true;
    this.dialogRef.disableClose = true;
    const operacion = this.data
      ? this.huespedService.actualizar(this.data.id, request)
      : this.huespedService.registrar(request);

    operacion.pipe(finalize(() => {
      this.guardando = false;
      this.dialogRef.disableClose = false;
    })).subscribe({
      next: () => {
        this.dialogRef.close(true);
        const mensaje = this.data ? 'Huésped actualizado' : 'Huésped registrado';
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
