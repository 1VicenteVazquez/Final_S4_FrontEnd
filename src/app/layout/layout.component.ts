import { Component, OnInit } from '@angular/core';
import { ThemeService } from '../core/services/theme.service';
import { AuthService } from '../core/services/auth.service';

interface MenuItem {
  label: string;
  icon: string;
  route: string;
  adminOnly?: boolean;
}

@Component({
  selector: 'app-layout',
  standalone: false,
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss'
})
export class LayoutComponent implements OnInit {
  sidenavAbierto = true;
  isAdmin = false;
  username: string | null = null;

  menuItems: MenuItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'Reservaciones', icon: 'calendar_month', route: '/reservaciones' },
    { label: 'Habitaciones', icon: 'bed', route: '/habitaciones' },
    { label: 'Huéspedes', icon: 'people', route: '/huespedes' },
    { label: 'Reportes', icon: 'assessment', route: '/reportes', adminOnly: true },
    { label: 'Usuarios', icon: 'manage_accounts', route: '/usuarios', adminOnly: true }
  ];

  constructor(public themeService: ThemeService, private authService: AuthService) { }

  ngOnInit(): void {
    this.isAdmin = this.authService.isAdmin();
    this.username = this.authService.getUsername();
  }

  toggleSidenav(): void { this.sidenavAbierto = !this.sidenavAbierto; }
  cerrarSesion(): void { this.authService.logout(); }
}
