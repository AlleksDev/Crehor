import { Component } from '@angular/core';
import { Horario } from '../../horario/interfaces/horario';
import { Igrupo } from '../interfaces/igrupo';
import { GruposService } from '../services/grupos.service';
@Component({
  selector: 'app-vista-principal',
  standalone: false,
  templateUrl: './vista-principal.component.html',
  styleUrl: './vista-principal.component.css'
})
export class VistaPrincipalComponent {
  formVisible: boolean = false
  grupos: Igrupo[] = []
  teacherId: string = ''

  constructor(private grpSrv: GruposService){}

  ngOnInit(){
    this.teacherId=localStorage.getItem('teacherId') || ''
    this.grpSrv.getAll().subscribe(
      data => {
        this.grupos = data
        console.log(this.grupos);
      },
      error => {
        console.error('Error al obtener los grupos:', error);
        // Cargar datos precargados si falla la API
        this.grupos = [
          { id: 1, grade: 2, group: 'A', hasSchedule: true, status: 'Activo', startDate: '12 de enero', hours: 12, teachers: 12 },
          { id: 2, grade: 2, group: 'A', hasSchedule: true, status: 'Activo', startDate: '12 de enero', hours: 20, teachers: 12 },
          { id: 3, grade: 2, group: 'A', hasSchedule: true, status: 'Activo', startDate: '12 de enero', hours: 10, teachers: 12 },
          { id: 4, grade: 2, group: 'A', hasSchedule: true, status: 'Activo', startDate: '12 de enero', hours: 40, teachers: 12 },
          { id: 5, grade: 2, group: 'A', hasSchedule: true, status: 'Activo', startDate: '12 de enero', hours: 12, teachers: 12 },
          { id: 6, grade: 2, group: 'A', hasSchedule: false, status: 'Inactivo', startDate: '12 de enero', hours: null, teachers: null }
        ] as any[];
      }
    );
  }

  changeVisibilityForm(): void {
    this.formVisible = !this.formVisible
  }
}
