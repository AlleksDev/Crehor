import { Component } from '@angular/core';

@Component({
  selector: 'app-auth-layout',
  templateUrl: './auth-layout.component.html',
  styleUrls: ['./auth-layout.component.css']
})
export class AuthLayoutComponent {
  /** Controla qué formulario se muestra en el panel superpuesto */
  showRegister = false;

  onSwitchToRegister(): void {
    this.showRegister = true;
  }

  onSwitchToLogin(): void {
    this.showRegister = false;
  }
}
