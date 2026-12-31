import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-auth-layout',
  templateUrl: './auth-layout.component.html',
  styleUrls: ['./auth-layout.component.css']
})
export class AuthLayoutComponent {
  /** Controla qué formulario se muestra */
  showRegister = false;

  /** Semana decorativa del panel de marca */
  readonly muestra = [
    ...[1, 3].flatMap(d => [1, 2].map(h => ({ day: d, hour: h, subject: 'Matemáticas' }))),
    ...[2, 4].flatMap(d => [1, 2, 3].map(h => ({ day: d, hour: h, subject: 'Historia' }))),
    ...[1, 3, 5].flatMap(d => [4, 5].map(h => ({ day: d, hour: h, subject: 'Biología' }))),
    ...[2, 5].flatMap(d => [6, 7].map(h => ({ day: d, hour: h, subject: 'Química' }))),
    ...[1, 2, 3].map(h => ({ day: 5, hour: h, subject: 'Inglés' })),
    { day: 4, hour: 5, subject: 'Arte' }, { day: 4, hour: 6, subject: 'Arte' }
  ];

  constructor(private router: Router, private userService: UserService) {
    this.showRegister = this.router.url.startsWith('/register');
    this.userService.salirDemo();
  }

  demo(): void { this.userService.entrarDemo(); }
  onSwitchToRegister(): void { this.showRegister = true; }
  onSwitchToLogin(): void { this.showRegister = false; }
}
