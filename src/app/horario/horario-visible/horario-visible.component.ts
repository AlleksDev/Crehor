import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IHorarioShow } from '../interfaces/i-horario-show';
import { Iprofesor } from '../../profesores/interfaces/Iprofesor';
import { HorarioService } from '../services/horario.service';
import { ProfesorService } from '../../profesores/services/profesor.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-horario-visible',
  templateUrl: './horario-visible.component.html',
  styleUrl: './horario-visible.component.css'
})
export class HorarioVisibleComponent implements OnInit {
  horarioGroup: IHorarioShow[] = []
  horario: IHorarioShow[][] = Array.from({ length: 10 }, () => Array(5).fill(null));
  dias: string[] = [
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes"
  ]
  profSelected: Iprofesor = {
    id: 0,
    name: '',
    lastname: '',
    phone: '',
    specialism: 0,
    degree: ''
  }
  isLoading: boolean = true

  constructor(
    private horServ: HorarioService,
    private prfServ: ProfesorService,
    private toastService: ToastService,
    private route: ActivatedRoute
  ){}

  ngOnInit(): void {
    const id: string = this.route.snapshot.paramMap.get('id') || ''
    
    if (id) {
      // 1. Fetch teacher details
      this.prfServ.getAll().subscribe({
        next: (profesores) => {
          const found = profesores.find((p: any) => p.id.toString() === id);
          if (found) {
            this.profSelected = found;
          }
        },
        error: (err) => {
          console.error('Error al cargar profesor en visor de horario:', err);
        }
      });

      // 2. Fetch the teacher's schedule
      this.horServ.getHorarioByTeacher(id).subscribe({
        next: (response) => {
          this.horarioGroup = response;
          this.isLoading = false;
          
          // Re-populate the 2D grid once
          this.horario = Array.from({ length: 10 }, () => Array(5).fill(null));
          this.horarioGroup.forEach(sch => {
            if (sch.hour >= 1 && sch.hour <= 10 && sch.day >= 1 && sch.day <= 5) {
              this.horario[sch.hour - 1][sch.day - 1] = sch;
            }
          });
          
          this.toastService.showSuccess('Horario del docente cargado correctamente.');
        },
        error: (error) => {
          this.isLoading = false;
          this.toastService.showError('No se pudo obtener el horario del docente.');
          console.error('Error al obtener el horario:', error);
        }
      });
    }
  }

  printSchedule(): void {
    window.print();
  }

  // Dynamic Pastel HSL Generators
  getSubjectColor(subjectName: string): string {
    if (!subjectName) return 'transparent';
    let hash = 0;
    for (let i = 0; i < subjectName.length; i++) {
      hash = subjectName.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash % 360);
    return `hsl(${hue}, 80%, 93%)`;
  }

  getSubjectBorderColor(subjectName: string): string {
    if (!subjectName) return 'transparent';
    let hash = 0;
    for (let i = 0; i < subjectName.length; i++) {
      hash = subjectName.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash % 360);
    return `hsl(${hue}, 60%, 55%)`;
  }

  getSubjectTextColor(subjectName: string): string {
    if (!subjectName) return 'inherit';
    let hash = 0;
    for (let i = 0; i < subjectName.length; i++) {
      hash = subjectName.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash % 360);
    return `hsl(${hue}, 75%, 26%)`;
  }
}
