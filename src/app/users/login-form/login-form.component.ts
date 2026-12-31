import { Component, EventEmitter, Output } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Iuser } from '../interface/iuser';
import { UserService } from '../services/user.service';
import { ToastService } from '../../services/toast.service';
import { jwtDecode } from 'jwt-decode';

@Component({
  selector: 'app-login-form',
  templateUrl: './login-form.component.html',
  styleUrls: ['./login-form.component.css']
})
export class LoginFormComponent {
  /** Notifica al AuthLayoutComponent que el usuario quiere ir al registro */
  @Output() goRegister = new EventEmitter<void>();

  user: Iuser = {
    id: 0,
    name: '',
    password: '',
    idTeacher: 0
  };
  nameValid: boolean = true;
  isSubmitting: boolean = false;

  constructor(
    private router: Router,
    private userService: UserService,
    private toastService: ToastService
  ) {}

  /** Emite el evento para que AuthLayoutComponent muestre el formulario de registro */
  goToRegister(): void {
    this.goRegister.emit();
  }

  validateEmail(email: string): boolean {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  }

  login(): void {
    this.isSubmitting = true;

    if (!this.user.name || !this.user.password) {
      this.toastService.showWarning('Por favor, completa todos los campos.');
      this.isSubmitting = false;
      return;
    }

    this.userService.login(this.user).subscribe(
      response => {
        const token = response.token;
        localStorage.setItem('jwtToken', token);

        const decodedToken: any = jwtDecode(token);

        localStorage.setItem('userId', decodedToken.id);
        localStorage.setItem('teacherId', decodedToken.teachId);
        localStorage.setItem('username', this.user.name);
        if(decodedToken.teachId===16){
          this.router.navigate(['/panel']);
          this.isSubmitting = false;
        }else {
          this.router.navigate(['/home-teacher', decodedToken.teachId])
        }
      },
      error => {
        this.toastService.showError(error instanceof HttpErrorResponse && error.status !== 401
          ? 'El servidor no pudo iniciar tu sesión. Intenta de nuevo en un momento.'
          : 'El correo o la contraseña no coinciden. Revísalos e intenta otra vez.');
        this.isSubmitting = false;
      }
    );
  }
}