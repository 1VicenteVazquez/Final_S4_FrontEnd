import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpErrorResponse } from '@angular/common/http';
import { UsuarioResponse, UsuarioRequest, ROLES_CATALOGO } from '../../core/models/usuario.model';
import { UsuarioService } from '../usuario.service';
import { ErrorHandlerService } from '../../core/services/error-handler.service';

@Component({
  selector: 'app-usuario-form',
  standalone: false,
  templateUrl: './usuario-form.component.html',
  styleUrl: './usuario-form.component.scss'
})
export class UsuarioFormComponent implements OnInit {

  guardando = false;
  esEdicion = false;
  form: FormGroup;
  readonly rolesCatalogo = ROLES_CATALOGO;

  constructor(
    private fb: FormBuilder,
    private usuarioService: UsuarioService,
    private snackBar: MatSnackBar,
    private errorHandlerService: ErrorHandlerService,
    private dialogRef: MatDialogRef<UsuarioFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: UsuarioResponse | null
  ) {
    this.form = this.fb.group({
      username: ['', [
        Validators.required, Validators.minLength(5), Validators.maxLength(20),
        Validators.pattern(/^[a-zA-Z0-9._-]+$/)
      ]],
      password: ['', [
        Validators.required, Validators.minLength(8), Validators.maxLength(64),
        Validators.pattern(/^(?=.*[a-zA-Z])(?=.*[0-9]).+$/)
      ]],
      roles: [[], [Validators.required]]
    });
  }

  ngOnInit(): void {
    if (this.data) {
      this.esEdicion = true;
      this.form.patchValue({
        username: this.data.username,
        roles: this.data.roles[0] ?? ''
      });

      this.form.get('password')?.setValidators([
        Validators.minLength(8), Validators.maxLength(64),
        Validators.pattern(/^(?=.*[a-zA-Z])(?=.*[0-9]).+$/)
      ]);
      this.form.get('password')?.updateValueAndValidity();
    }
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.guardando = true;
    const valores = this.form.getRawValue();
    const request: UsuarioRequest = {
      ...valores,
      roles: Array.isArray(valores.roles)
        ? valores.roles
        : valores.roles ? [valores.roles] : []
    };
    if (this.esEdicion && !request.password) request.password = undefined;

    const obs = this.esEdicion
      ? this.usuarioService.actualizar(this.data!.id, request)
      : this.usuarioService.registrar(request);

    obs.subscribe({
      next: () => {
        this.guardando = false;
        this.dialogRef.close(true);
        this.mostrarMensaje(`Usuario: ${request.username} ${this.esEdicion ? 'actualizado' : 'registrado'}`);
      },
      error: (err: HttpErrorResponse) => {
        this.guardando = false;
        if (err.status === 400) this.errorHandlerService.manejarErroresFormulario(err, this.form);
        else if (err.status !== 401 && err.status !== 403) this.errorHandlerService.manejarError(err);
      }
    });
  }

  cancelar(): void {
    this.dialogRef.close(false);
  }

  private mostrarMensaje(mensaje: string): void {
    this.snackBar.open(mensaje, 'Cerrar', { duration: 3000 });
  }
}
