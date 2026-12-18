import { Injectable } from '@angular/core';
import { HttpContextToken, HttpErrorResponse } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormGroup } from '@angular/forms';

export const MANEJAR_VALIDACION_FORMULARIO =
  new HttpContextToken<boolean>(() => false);

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {

  constructor(
    private snackBar: MatSnackBar
  ) { }

  manejarError(error: HttpErrorResponse): void {
    const mensaje = this.obtenerMensaje(error);

    this.snackBar.open(mensaje, 'Cerrar', {
      duration: 4000
    });
  }

  manejarErroresFormulario(
    error: HttpErrorResponse,
    form: FormGroup
  ): void {

    const errores: unknown = error.error?.errores;

    if (error.status !== 400 || !Array.isArray(errores)) {
      this.manejarError(error);
      return;
    }

    let tieneErroresCampo = false;

    errores.forEach((errorCampo: unknown) => {

      if (typeof errorCampo !== 'string') {
        return;
      }

      const separador = errorCampo.indexOf(':');

      if (separador === -1) {
        return;
      }

      const campo = errorCampo.substring(0, separador).trim();
      const mensaje = errorCampo.substring(separador + 1).trim();

      const control = form.get(campo);

      if (control && control.enabled && mensaje) {
        control.setErrors({
          ...control.errors,
          backend: mensaje
        });

        control.markAsTouched();
        tieneErroresCampo = true;
      }
    });

    if (!tieneErroresCampo) {
      this.manejarError(error);
    }
  }

  private obtenerMensaje(error: HttpErrorResponse): string {
    const detalle = error.error?.detail ?? error.error?.message;

    switch (error.status) {
      case 0:
        return 'No fue posible conectar con el servidor.';

      case 400:
        return detalle ?? 'Los datos enviados no son válidos.';

      case 401:
        return 'Tu sesión ha expirado. Inicia sesión nuevamente.';

      case 403:
        return 'No cuentas con permisos para realizar esta acción.';

      case 404:
        return detalle ?? 'El recurso solicitado no existe.';

      case 409:
        return detalle ?? 'La operación incumple una regla de negocio.';

      case 500:
        return 'Ocurrió un error inesperado en el servidor.';

      case 503:
        return 'El servicio no está disponible. Intenta más tarde.';

      default:
        return 'Ocurrió un error inesperado.';
    }
  }
}