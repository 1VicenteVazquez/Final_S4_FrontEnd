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
  errorReservas = false;
  errorHabitaciones = false;
  errorHuespedes = false;
  errorUsuarios = false;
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
    this.cargarReservas();
    this.cargarHabitaciones();
    this.cargarHuespedes();
  }

  cargarReservas(): void {
    this.errorReservas = false;
    this.totalReservasActivas = null;
    this.reservaService.listar().subscribe({
      next: reservas => this.totalReservasActivas = reservas.filter(r =>
        r.estado === 'CONFIRMADA' || r.estado === 'EN_CURSO'
      ).length,
      error: () => this.errorReservas = true
    });
  }

  cargarHabitaciones(): void {
    this.errorHabitaciones = false;
    this.totalHabitacionesDisponibles = null;
    this.habitacionService.listar().subscribe({
      next: habitaciones => this.totalHabitacionesDisponibles = habitaciones.filter(h =>
        h.estadoRegistro === 'ACTIVO' && h.estado === 'DISPONIBLE'
      ).length,
      error: () => this.errorHabitaciones = true
    });
  }

  cargarHuespedes(): void {
    this.errorHuespedes = false;
    this.totalHuespedesActivos = null;
    this.huespedService.listar().subscribe({
      next: huespedes => this.totalHuespedesActivos = huespedes.filter(h =>
        h.estadoRegistro === 'ACTIVO'
      ).length,
      error: () => this.errorHuespedes = true
    });
  }

  listarUsuarios(): void {
    this.errorUsuarios = false;
    this.totalUsuarios = null;
    this.usuarioService.listar().subscribe({
      next: usuarios => this.totalUsuarios = usuarios.length,
      error: () => this.errorUsuarios = true
    });
  }
}
