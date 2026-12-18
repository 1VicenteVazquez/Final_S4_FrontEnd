import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';
import { HuespedFormComponent } from '../huesped-form/huesped-form.component';
import { finalize } from 'rxjs';
import { HuespedResponse } from '../../core/models/huesped.model';
import { HuespedService } from '../huesped.service';

@Component({
  selector: 'app-huesped-list',
  standalone: false,
  templateUrl: './huesped-list.component.html',
  styleUrl: './huesped-list.component.scss'
})
export class HuespedListComponent implements OnInit {

  columnas = ['nombre', 'email', 'telefono', 'documento', 'nacionalidad', 'acciones'];
  huespedes: HuespedResponse[] = [];
  cargando = false;
  errorCarga = false;
  esAdmin = false;

  constructor(
    private huespedService: HuespedService,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.esAdmin = this.authService.isAdmin();
    this.buscar();
  }

  abrirFormulario(huesped?: HuespedResponse): void {
    const ref = this.dialog.open(HuespedFormComponent, {
      width: '680px',
      maxWidth: '95vw',
      data: huesped ?? null
    });

    ref.afterClosed().subscribe(guardado => {
      if (guardado) this.buscar();
    });
  }

  eliminar(huesped: HuespedResponse): void {
    if (this.cargando || !this.authService.isAdmin()) return;

    const nombre = `${huesped.nombre} ${huesped.apellidoPaterno} ${huesped.apellidoMaterno}`;
    if (!confirm(`¿Eliminar al huésped "${nombre}"?`)) return;

    this.cargando = true;
    this.huespedService.eliminar(huesped.id).subscribe({
      next: () => {
        this.snackBar.open('Huésped eliminado correctamente', 'Cerrar', { duration: 3000 });
        this.buscar();
      },
      error: () => this.cargando = false
    });
  }

  buscar(): void {
    this.cargando = true;
    this.errorCarga = false;

    this.huespedService.listar()
      .pipe(finalize(() => this.cargando = false))
      .subscribe({
        next: (data) => this.huespedes = data,
        error: () => this.errorCarga = true
      });
  }
}
