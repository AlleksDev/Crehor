import { Component, EventEmitter, Output } from '@angular/core';
import { UserService } from '../services/user.service';
import { Iuser } from '../interface/iuser';
import { mensajeDeError } from '../../services/api';
import { ToastService } from '../../services/toast.service';

interface IRegisterForm {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

@Component({
  selector: 'app-register-form',
  templateUrl: './register-form.component.html',
  styleUrls: ['./register-form.component.css']
})
export class RegisterFormComponent {
  /** Notifica al AuthLayoutComponent que el usuario quiere volver al login */
  @Output() goLogin = new EventEmitter<void>();

  registerData: IRegisterForm = {
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  };

  passwordMismatch: boolean = false;
  isSubmitting: boolean = false;
  registerError: string = '';
  registerSuccess: boolean = false;

  constructor(
    private userService: UserService,
    private toastService: ToastService
  ) {}

  /** Valida que las contraseñas coincidan */
  checkPasswordMatch(): void {
    this.passwordMismatch =
      !!this.registerData.confirmPassword &&
      this.registerData.password !== this.registerData.confirmPassword;
  }

  /** Emite el evento para que AuthLayoutComponent muestre el formulario de login */
  goToLogin(): void {
    this.goLogin.emit();
  }

  register(): void {
    this.registerError = '';

    // Validaciones básicas
    if (
      !this.registerData.fullName ||
      !this.registerData.email ||
      !this.registerData.password ||
      !this.registerData.confirmPassword
    ) {
      this.toastService.showWarning('Por favor, completa todos los campos.');
      return;
    }

    if (this.registerData.password !== this.registerData.confirmPassword) {
      this.passwordMismatch = true;
      return;
    }

    if (this.registerData.password.length < 6) {
      this.toastService.showWarning('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    this.isSubmitting = true;

    // Mapea al modelo Iuser que espera el servicio
    const newUser: Iuser = {
      id: 0,
      name: this.registerData.email,
      password: this.registerData.password,
      idTeacher: 0
    };

    this.userService.register(newUser, this.registerData.fullName).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.registerSuccess = true;
        this.toastService.showSuccess('Cuenta creada exitosamente. Ahora puedes iniciar sesión.');
        this.goToLogin();
      },
      error: (err) => {
        this.isSubmitting = false;
        this.registerError = mensajeDeError(err, 'No se pudo crear la cuenta. Intenta de nuevo.');
        this.toastService.showError(this.registerError);
        console.error('Error en registro:', err);
      }
    });
  }
}
