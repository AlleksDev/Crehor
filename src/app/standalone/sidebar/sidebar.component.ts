import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UserService } from '../../users/services/user.service';
import { OfflineStateService } from '../../services/offline-state.service';
import { IconoComponent } from '../../shared/icono.component';
import { BotonTemaComponent } from '../../shared/boton-tema.component';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterModule, CommonModule, IconoComponent, BotonTemaComponent],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent {
  readonly teacherId = localStorage.getItem('teacherId') || '';

  /** Coordinación abre en el panel; un docente abre en su propia semana */
  readonly navItems = [
    this.teacherId && this.teacherId !== '16'
      ? { label: 'Mi horario', icon: 'panel', route: '/home-teacher/' + this.teacherId }
      : { label: 'Panel', icon: 'panel', route: '/panel' },
    { label: 'Horarios',   icon: 'calendario', route: '/horarios' },
    { label: 'Grupos',     icon: 'grupos',     route: '/grupos' },
    { label: 'Profesores', icon: 'docente',    route: '/profs' },
    { label: 'Materias',   icon: 'materia',    route: '/materias' },
  ];

  constructor(public userService: UserService, public offline: OfflineStateService) {}

  logout(): void {
    this.userService.logout();
  }
}
