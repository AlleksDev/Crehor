import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Icurso } from '../../materias/interfaces/icurso';
import { Igrupo } from '../../grupos/interfaces/igrupo';
import { GruposService } from '../../grupos/services/grupos.service';
import { HorarioService } from '../services/horario.service';
import { Horario } from '../interfaces/horario';
import { mensajeDeError } from '../../services/api';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-vista-armar-horario',
  standalone: false,
  templateUrl: './vista-armar-horario.component.html',
  styleUrls: ['./vista-armar-horario.component.css']
})
export class VistaArmarHorarioComponent implements OnInit {
  cursSelected: Icurso  = {
    materia: {
      id:0,
      name: '',
      credits: 0,
      hours: 0,
      grade: 0,
      state: true
    },
    profr: {
      id: 0,
      name: '',
      lastname: '',
      phone: '',
      specialism: 0,
      degree: ''
    },
    grupo: {
      id:0,
      grade: 0,
      group: '',
      hasSchedule: false
    }
  }
  cursos: Icurso[] = [];
  schedule: Horario[] = []
  grupoSelected: Igrupo = {
    id: 0,
    grade: 0,
    group: '',
    hasSchedule: false
  }

  constructor(
    private horServ: HorarioService,
    private grpServ: GruposService,
    private toastService: ToastService,
    private _router: Router
  ) {
    const cursosGuardados = localStorage.getItem('listaCursosPorAnotar');
    this.cursos = cursosGuardados ? (JSON.parse(cursosGuardados) as Icurso[]) : [];
    // Con una clase ya elegida se puede colocar desde el primer clic
    if (this.cursos.length) this.cursSelected = this.cursos[0];
  }

  ngOnInit() {
    const grpId = localStorage.getItem('group');
    if (grpId) {
      this.grpServ.getAll().subscribe({
        next: (grupos) => {
          const found = grupos.find((g: any) => g.id.toString() === grpId);
          if (found) {
            this.grupoSelected = found;
          }
        },
        error: (err) => {
          console.error('Error al cargar grupo en armar horario:', err);
        }
      });
    }
  }

  generate():void {
    const grp = localStorage.getItem('group') || ''
    if (!grp) {
      this.toastService.showError('No se encontró el grupo seleccionado en la sesión.');
      return;
    }

    if (this.schedule.length === 0) {
      this.toastService.showWarning('Debes asignar al menos una hora en el calendario antes de guardar.');
      return;
    }

    this.horServ.addHorario(grp, this.schedule).subscribe({
      next: (response) => {
        this.toastService.showSuccess(`¡Horario guardado correctamente para el Grupo ${this.grupoSelected.grade}°${this.grupoSelected.group}!`);
        localStorage.removeItem('listaCursosPorAnotar');
        this._router.navigate(['/horarios']);
      },
      error: (error) => {
        this.toastService.showError(mensajeDeError(error, 'Error al guardar el horario escolar.'));
        console.error('Error al guardar horario:', error);
      }
    });
  }

  horasColocadas(curso: Icurso): number {
    return this.schedule.filter(h => h.subjectId === curso.materia.id).length;
  }

  get horasNecesarias(): number {
    return this.cursos.reduce((s, c) => s + (Number(c.materia.hours) || 0), 0);
  }

  onScheduleUpdate(newSchedule: Horario[]) {
    this.schedule = [...newSchedule];
  }
}
