import { Component, OnInit } from '@angular/core';
import { UsuarioService } from '../usuarios/usuario.service';
import { AuthService } from '../core/services/auth.service';
import { HuespedService } from '../huespedes/huesped.service';
import { HabitacionService } from '../habitaciones/habitacion.service';
import { ReservaService } from '../reservaciones/reserva.service';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  totalReservasActivas: number | null = null;
  totalHabitacionesDisponibles: number | null = null;
  totalHuespedesActivos: number | null = null;
  totalUsuarios: number | null = null;
  isAdmin = false;

  constructor(
    private usuarioService: UsuarioService,
    private authService: AuthService,
    private huespedService: HuespedService,
    private habitacionService: HabitacionService,
    private reservaService: ReservaService
  ) { }

  ngOnInit(): void {
    this.isAdmin = this.authService.isAdmin();
    this.cargarResumen();
    if (this.isAdmin) this.listarUsuarios();
  }

  private cargarResumen(): void {
    this.reservaService.listar().subscribe({
      next: reservas => this.totalReservasActivas = reservas.filter(r =>
        r.estado === 'CONFIRMADA' || r.estado === 'EN_CURSO'
      ).length
    });
    this.habitacionService.listar().subscribe({
      next: habitaciones => this.totalHabitacionesDisponibles = habitaciones.filter(h =>
        h.estadoRegistro === 'ACTIVO' && h.estado === 'DISPONIBLE'
      ).length
    });
    this.huespedService.listar().subscribe({
      next: huespedes => this.totalHuespedesActivos = huespedes.filter(h =>
        h.estadoRegistro === 'ACTIVO'
      ).length
    });
  }

  private listarUsuarios(): void {
    this.usuarioService.listar().subscribe({
      next: usuarios => this.totalUsuarios = usuarios.length
    });
  }
}
