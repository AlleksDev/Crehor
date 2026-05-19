import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UserService } from '../../users/services/user.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent {

  navItems = [
    { label: 'Dashboard',  icon: 'fa-solid fa-table-cells-large', route: '/' },
    { label: 'Horarios',   icon: 'fa-solid fa-calendar-days',     route: '/horarios' },
    { label: 'Grupos',     icon: 'fa-solid fa-people-group',      route: '/grupos' },
    { label: 'Profesores', icon: 'fa-solid fa-chalkboard-user',   route: '/profs' },
    { label: 'Materias',   icon: 'fa-solid fa-book',              route: '/materias' },
  ];

  constructor(private userService: UserService) {}

  logout(): void {
    this.userService.logout();
  }
}
