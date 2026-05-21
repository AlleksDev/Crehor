import { Router } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { Icurso } from '../../materias/interfaces/icurso';
import { Igrupo } from '../../grupos/interfaces/igrupo';
import { Imateria } from '../../materias/interfaces/imateria';
import { Iprofesor } from '../../profesores/interfaces/Iprofesor';
import { ProfesorService } from '../../profesores/services/profesor.service';
import { MateriaService } from '../../materias/materia.service';
import { GruposService } from '../../grupos/services/grupos.service';
import { ToastService } from '../../services/toast.service';
import { HorarioService } from '../services/horario.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-vista-agregar-horario',
  standalone: false,
  templateUrl: './vista-agregar-horario.component.html',
  styleUrl: './vista-agregar-horario.component.css'
})
export class VistaAgregarHorarioComponent implements OnInit {
  unselectedMat: boolean = false
  unselectedProf: boolean = false
  cursos: Icurso[] = []
  grupos: Igrupo[] = []
  materias: Imateria[] = []
  profesores: Iprofesor[] = []
  
  grupoSelected: Igrupo = {
    id: 0,
    grade: 0,
    group: '',
    hasSchedule: false
  }

  profSelected: Iprofesor = {
    id: 0,
    name: '',
    lastname: '',
    phone: '',
    specialism: 0,
    degree: ''
  }
  
  matselected: Imateria = {
    id: 0,
    name: '',
    credits: 0,
    hours: 0,
    grade: 0,
    state: true
  }
  
  cursoSelected: Icurso = {
    materia: this.matselected,
    profr: this.profSelected,
    grupo: this.grupoSelected
  }
  
  gruposVisibles: boolean = false

  constructor(
    private _router: Router, 
    private grpServ: GruposService, 
    private prfServ: ProfesorService, 
    private matServ: MateriaService,
    private toastService: ToastService,
    private horServ: HorarioService
  ) {}

  ngOnInit() {
    const savedGroupId = localStorage.getItem('group');

    const teachers$ = this.prfServ.getAll();
    const subjects$ = this.matServ.getAll();
    const groups$ = this.grpServ.getAll();

    forkJoin([teachers$, subjects$, groups$]).subscribe({
      next: ([teachers, materias, grupos]) => {
        // Filter out coordinator accounts from selectable teachers list
        this.profesores = teachers.filter((p: any) => p.id !== 16);
        // Only list active subjects
        this.materias = materias.filter((m: any) => m.state === true || String(m.state) === 'true');
        this.grupos = grupos;

        if (savedGroupId) {
          const selected = this.grupos.find(g => g.id.toString() === savedGroupId);
          if (selected) {
            this.grupoSelected = selected;
            this.cursoSelected.grupo = selected;

            // If the group already has a schedule, reconstruct the courses
            if (selected.hasSchedule) {
              this.horServ.getHorario(savedGroupId).subscribe({
                next: (existingSchedule) => {
                  const loadedCursos: Icurso[] = [];
                  existingSchedule.forEach((sch: any) => {
                    const foundTeacher = this.profesores.find(t => `${t.name} ${t.lastname}` === sch.teacher);
                    const foundSubject = this.materias.find(s => s.name === sch.subject);

                    if (foundTeacher && foundSubject) {
                      const alreadyAdded = loadedCursos.some(c => c.materia.id === foundSubject.id);
                      if (!alreadyAdded) {
                        loadedCursos.push({
                          materia: foundSubject,
                          profr: foundTeacher,
                          grupo: selected
                        });
                      }
                    }
                  });
                  this.cursos = loadedCursos;
                  if (loadedCursos.length > 0) {
                    this.toastService.showInfo('Se cargaron las materias y docentes previamente asignados a este grupo.');
                  }
                },
                error: (err) => {
                  console.error('Error al precargar cursos existentes:', err);
                }
              });
            }
          }
        }
      },
      error: (err) => {
        console.error('Error al inicializar datos:', err);
        this.toastService.showError('No se pudieron cargar los catálogos escolares.');
      }
    });
  }

  addCurso(): void {
    if (!this.cursoSelected.materia.id) {
      this.toastService.showWarning("Por favor, selecciona una materia de la lista.");
      return;
    }
    if (!this.cursoSelected.profr.id) {
      this.toastService.showWarning("Por favor, selecciona un docente para impartir la materia.");
      return;
    }

    // Verify if subject is already added
    const alreadyExists = this.cursos.some(c => c.materia.id === this.cursoSelected.materia.id);
    if (alreadyExists) {
      this.toastService.showWarning(`La materia "${this.cursoSelected.materia.name}" ya ha sido agregada.`);
      return;
    }

    const cursoAux: Icurso = {
      materia: { ...this.cursoSelected.materia },
      profr: { ...this.cursoSelected.profr },
      grupo: { ...this.cursoSelected.grupo }
    };

    this.cursos.push(cursoAux);
    this.toastService.showSuccess(`Curso asignado: ${cursoAux.materia.name} con Prof. ${cursoAux.profr.name}`);

    // Reset selections but keep the current group
    this.cursoSelected = {
      materia: {
        id: 0,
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
      grupo: this.grupoSelected
    };
  }

  deleteCurso(index: number): void {
    const deleted = this.cursos[index];
    this.cursos.splice(index, 1);
    this.toastService.showInfo(`Curso removido: ${deleted.materia.name}`);
  }

  get totalCursosHours(): number {
    return this.cursos.reduce((sum, c) => sum + (c.materia.hours || 0), 0);
  }

  goNext(): void {
    if (this.cursos.length > 0) {
      localStorage.setItem('listaCursosPorAnotar', JSON.stringify(this.cursos));
      this._router.navigate(['/armar-horario']);
    } else {
      this.toastService.showWarning('Debes agregar al menos un curso (vinculación Materia-Docente) para continuar.');
    }
  }
} 
