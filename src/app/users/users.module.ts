import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AuthLayoutComponent } from './auth-layout/auth-layout.component';
import { LoginFormComponent } from './login-form/login-form.component';
import { RegisterFormComponent } from './register-form/register-form.component';
import { CompartidoModule } from '../shared/compartido.module';

@NgModule({
  declarations: [
    AuthLayoutComponent,
    LoginFormComponent,
    RegisterFormComponent
  ],
  imports: [
    CompartidoModule,
    RouterModule,
    CommonModule,
    FormsModule
  ],
  exports: [
    AuthLayoutComponent,
    LoginFormComponent,
    RegisterFormComponent
  ]
})
export class UsersModule { }
