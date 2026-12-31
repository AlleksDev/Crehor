import { Component, Input, Output, EventEmitter, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { Horario } from '../interfaces/horario';
import { Icurso } from '../../materias/interfaces/icurso';
import { HorarioService } from '../services/horario.service';
import { ToastService } from '../../services/toast.service';
import { ProfesorService } from '../../profesores/services/profesor.service';
import { MateriaService } from '../../materias/materia.service';
import { Ficha } from '../../shared/tablero.component';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-pantilla-dias-horario',
  templateUrl: './pantilla-dias-horario.component.html',
  styleUrl: './pantilla-dias-horario.component.css'
})
export class PantillaDiasHorarioComponent implements OnInit, OnChanges {
  horarios: Horario[] = []
  dias: string[] = [
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes"
  ]
  @Input() cursoCandidato: Icurso = {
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
      id: 0,
      grade: 0,
      group: '',
      hasSchedule: false
    }
  }
  @Input() selectedCard: any = null;
  @Input() schedule: any[][] = Array.from({ length: 10 }, () => Array(5).fill(null));
  @Output() updateSchedule = new EventEmitter<Horario[]>();

  /** Horas en que el docente elegido ya da clase en otro grupo ("fila-columna") */
  ocupadas = new Map<string, string>();
  /** Horario guardado de este mismo grupo: no cuenta como choque */
  private propias = new Set<string>();
  private docenteConsultado = 0;

  allTeachers: any[] = [];
  allSubjects: any[] = [];

  constructor(
    private horServ: HorarioService,
    private toastService: ToastService,
    private prfServ: ProfesorService,
    private matServ: MateriaService
  ) {}

  ngOnInit(): void {
    const groupId = localStorage.getItem('group');
    if (groupId) {
      const teachers$ = this.prfServ.getAll();
      const subjects$ = this.matServ.getAll();

      forkJoin([teachers$, subjects$]).subscribe({
        next: ([teachers, materias]) => {
          this.allTeachers = teachers;
          this.allSubjects = materias;

          this.horServ.getHorario(groupId).subscribe({
            next: (existing) => {
              this.schedule = Array.from({ length: 10 }, () => Array(5).fill(null));
              this.horarios = [];
              this.propias.clear();

              existing.forEach((sch: any) => {
                const cursosGuardados = localStorage.getItem('listaCursosPorAnotar');
                const courses: Icurso[] = cursosGuardados ? JSON.parse(cursosGuardados) : [];
                
                // Intentar emparejar primero de los cursos listados en sesión
                let matchingCurso = courses.find(c => 
                  c.materia.name === sch.subject && 
                  `${c.profr.name} ${c.profr.lastname}` === sch.teacher
                );

                let subjectId = matchingCurso ? matchingCurso.materia.id : 0;
                let teacherId = matchingCurso ? matchingCurso.profr.id : 0;

                // Si no coincide, buscar en la lista global de profesores y materias
                if (subjectId === 0) {
                  const foundSubject = this.allSubjects.find(s => s.name === sch.subject);
                  if (foundSubject) subjectId = foundSubject.id;
                }
                if (teacherId === 0) {
                  const foundTeacher = this.allTeachers.find(t => `${t.name} ${t.lastname}` === sch.teacher);
                  if (foundTeacher) teacherId = foundTeacher.id;
                }

                if (sch.hour >= 1 && sch.hour <= 10 && sch.day >= 1 && sch.day <= 5) {
                  this.schedule[sch.hour - 1][sch.day - 1] = {
                    name: sch.subject,
                    teacherName: sch.teacher,
                    hour: sch.hour,
                    day: sch.day,
                    subjectId,
                    teacherId,
                    locked: true
                  };

                  this.propias.add(`${teacherId}-${sch.day}-${sch.hour}`);
                  this.horarios.push({
                    day: sch.day,
                    hour: sch.hour,
                    teacherId,
                    subjectId
                  });
                }
              });
              this.consultarOcupadas();
              this.updateSchedule.emit(this.horarios);
            },
            error: (err) => {
              console.error('Error al cargar horario existente en cuadrícula:', err);
            }
          });
        },
        error: (err) => {
          console.error('Error al precargar profesores o materias para la cuadrícula:', err);
        }
      });
    }
  }

  ngOnChanges(cambios: SimpleChanges): void {
    if (cambios['cursoCandidato']) this.consultarOcupadas();
  }

  get fichas(): (Ficha | null)[][] {
    return this.schedule.map(f => f.map(c => c ? { materia: c.name, detalle: c.teacherName } : null));
  }

  private esPropia(teacherId: number, day: number, hour: number): boolean {
    return this.propias.has(`${teacherId}-${day}-${hour}`);
  }

  /** Marca en el tablero las horas ocupadas del docente antes de que alguien haga clic */
  private consultarOcupadas(): void {
    const id = this.cursoCandidato?.profr?.id;
    this.docenteConsultado = id;
    if (!id) { this.ocupadas = new Map(); return; }
    this.horServ.getHorarioByTeacher(id.toString()).subscribe({
      next: (clases) => {
        if (this.docenteConsultado !== id) return;
        const nombre = this.cursoCandidato.profr.name;
        this.ocupadas = new Map(clases
          .filter(b => !this.esPropia(id, b.day, b.hour))
          .map(b => [`${b.hour - 1}-${b.day - 1}`, `${nombre} ya da clase en ${b.group || 'otro grupo'}`]));
      },
      error: (err) => console.error('Error al consultar horas ocupadas:', err)
    });
  }

  onCellClick(hour: number, day: number) {
    // If the cell is already occupied, allow removing it
    if (this.schedule[hour][day]) {
      this.schedule[hour][day] = null;
      this.horarios = this.horarios.filter(h => !(h.day === day + 1 && h.hour === hour + 1));
      this.updateSchedule.emit(this.horarios);
      return;
    }
  
    // Check if there is a selected subject
    if (!this.cursoCandidato?.materia?.name || !this.cursoCandidato?.materia?.id) {
      this.toastService.showWarning('Primero elige una clase de la lista.');
      return;
    }
  
    const teacherId = this.cursoCandidato.profr.id;
    const dayIndex = day + 1;
    const hourIndex = hour + 1;

    // Check teacher conflict across other groups
    this.horServ.getHorarioByTeacher(teacherId.toString()).subscribe({
      next: (teacherSchedule) => {
        const isBusyElsewhere = teacherSchedule.some(ts => 
          ts.day === dayIndex && 
          ts.hour === hourIndex &&
          !this.esPropia(teacherId, ts.day, ts.hour)
        );

        if (isBusyElsewhere) {
          this.toastService.showError(
            `${this.cursoCandidato.profr.name} ${this.cursoCandidato.profr.lastname} ya da clase en otro grupo el ${this.dias[day].toLowerCase()} a las ${hour + 7}:00. Elige otra hora.`
          );
          return;
        }

        // If no conflict, schedule the hour
        this.schedule[hour][day] = {
          name: this.cursoCandidato.materia.name,
          teacherName: `${this.cursoCandidato.profr.name} ${this.cursoCandidato.profr.lastname}`,
          hour: hourIndex,
          day: dayIndex,
          subjectId: this.cursoCandidato.materia.id,
          teacherId: teacherId,
          locked: true
        };

        this.horarios.push({
          day: dayIndex,
          hour: hourIndex,
          teacherId: teacherId,
          subjectId: this.cursoCandidato.materia.id
        });

        this.updateSchedule.emit(this.horarios);
      },
      error: (err) => {
        console.error('Error al validar disponibilidad del profesor:', err);
      }
    });
  }
}
