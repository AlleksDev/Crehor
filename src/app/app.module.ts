import { LOCALE_ID, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CommonModule, registerLocaleData } from '@angular/common';
import localeEsMx from '@angular/common/locales/es-MX';
import { CompartidoModule } from './shared/compartido.module';
import { MateriasModule } from './materias/materias.module';
import { ProfesoresModule } from "./profesores/profesores.module";
import { HorarioModule } from "./horario/horario.module";
import { SidebarComponent } from './standalone/sidebar/sidebar.component';
import { ToastComponent } from './standalone/toast/toast.component';
import { FormsModule } from '@angular/forms';
import { SesionInterceptor } from './services/sesion.interceptor';
import { UsersModule } from './users/users.module';
import { DashboardComponent } from './dashboard/dashboard.component';

registerLocaleData(localeEsMx);

@NgModule({
  declarations: [
    AppComponent,
    DashboardComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    MateriasModule,
    HttpClientModule,
    ProfesoresModule,
    HorarioModule,
    SidebarComponent,
    ToastComponent,
    CommonModule,
    FormsModule,
    UsersModule,
    CompartidoModule
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: SesionInterceptor, multi: true },
    { provide: LOCALE_ID, useValue: 'es-MX' }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
