import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IHorarioShow } from '../interfaces/i-horario-show';
import { Igrupo } from '../../grupos/interfaces/igrupo';
import { HorarioService } from '../services/horario.service';
import { GruposService } from '../../grupos/services/grupos.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-vista-visualizar-horario',
  templateUrl: './vista-visualizar-horario.component.html',
  styleUrl: './vista-visualizar-horario.component.css'
})
export class VistaVisualizarHorarioComponent implements OnInit {
  horarioGroup: IHorarioShow[] = []
  horario: IHorarioShow[][] = Array.from({ length: 10 }, () => Array(5).fill(null));
  dias: string[] = [
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes"
  ]
  grupoSelected: Igrupo = {
    id: 0,
    grade: 0,
    group: '',
    hasSchedule: false
  }
  isLoading: boolean = true

  constructor(
    private horServ: HorarioService,
    private grpServ: GruposService,
    private toastService: ToastService,
    private route: ActivatedRoute
  ){}

  ngOnInit(): void {
    const id: string = this.route.snapshot.paramMap.get('id') || ''
    
    if (id) {
      // 1. Fetch group details
      this.grpServ.getAll().subscribe({
        next: (grupos) => {
          const found = grupos.find((g: any) => g.id.toString() === id);
          if (found) {
            this.grupoSelected = found;
          }
        },
        error: (err) => {
          console.error('Error al cargar grupo en visor de horario:', err);
        }
      });

      // 2. Fetch the schedule
      this.horServ.getHorario(id).subscribe({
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
          
          this.toastService.showSuccess('Horario escolar cargado correctamente.');
        },
        error: (error) => {
          this.isLoading = false;
          this.toastService.showError('No se pudo cargar el horario escolar.');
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
