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

const routes:Routes = [
  {path: '', component: DashboardComponent},
  {path: 'grupos', component: VistaPrincipalComponent},
  {path: 'horarios', component: VistaHorariosComponent},
  {path: 'profs', component: VistaProfesoresComponent},
  {path: 'materias', component: VistaMateriasComponent},
  {path: 'addmat', component: VistaAgregarHorarioComponent},
  {path: 'armar-horario', component: VistaArmarHorarioComponent},
  // Ambas rutas usan AuthLayoutComponent; el toggle login/registro es interno
  {path: 'login', component: AuthLayoutComponent},
  {path: 'register', component: AuthLayoutComponent},
  {path: 'horario/:id', component: VistaVisualizarHorarioComponent},
  {path: 'home-teacher/:id', component: HorarioVisibleComponent}
]
@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }