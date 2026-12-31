import { VistaPrincipalComponent } from './grupos/vista-principal/vista-principal.component';
import { VistaProfesoresComponent } from './profesores/vista-profesores/vista-profesores.component';
import { VistaHorariosComponent } from './horario/vista-horarios/vista-horarios.component';
import { VistaMateriasComponent } from './materias/vista-materias/vista-materias.component';
import { VistaArmarHorarioComponent } from './horario/vista-armar-horario/vista-armar-horario.component';
import { VistaAgregarHorarioComponent } from './horario/vista-agregar-horario/vista-agregar-horario.component';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthLayoutComponent } from './users/auth-layout/auth-layout.component';
import { VistaVisualizarHorarioComponent } from './horario/vista-visualizar-horario/vista-visualizar-horario.component';
import { HorarioVisibleComponent } from './horario/horario-visible/horario-visible.component';
import { DashboardComponent } from './dashboard/dashboard.component';

const routes: Routes = [
  // Portada pública
  {
    path: '', pathMatch: 'full',
    title: 'Crehor: horarios escolares sin choques',
    loadComponent: () => import('./landing/landing.component').then(m => m.LandingComponent)
  },
  // Aplicación
  {path: 'panel', component: DashboardComponent, title: 'Panel | Crehor'},
  {path: 'grupos', component: VistaPrincipalComponent, title: 'Grupos | Crehor'},
  {path: 'horarios', component: VistaHorariosComponent, title: 'Horarios | Crehor'},
  {path: 'profs', component: VistaProfesoresComponent, title: 'Profesores | Crehor'},
  {path: 'materias', component: VistaMateriasComponent, title: 'Materias | Crehor'},
  {path: 'addmat', component: VistaAgregarHorarioComponent, title: 'Elegir clases | Crehor'},
  {path: 'armar-horario', component: VistaArmarHorarioComponent, title: 'Armar horario | Crehor'},
  // Ambas rutas usan AuthLayoutComponent; la URL decide el formulario inicial
  {path: 'login', component: AuthLayoutComponent, title: 'Iniciar sesión | Crehor'},
  {path: 'register', component: AuthLayoutComponent, title: 'Crear cuenta | Crehor'},
  {path: 'horario/:id', component: VistaVisualizarHorarioComponent, title: 'Horario del grupo | Crehor'},
  {path: 'home-teacher/:id', component: HorarioVisibleComponent, title: 'Mi horario | Crehor'},
  {path: '**', redirectTo: ''}
]
@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
