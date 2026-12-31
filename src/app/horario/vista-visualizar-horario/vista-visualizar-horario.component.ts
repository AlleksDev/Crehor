import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IHorarioShow } from '../interfaces/i-horario-show';
import { Igrupo } from '../../grupos/interfaces/igrupo';
import { HorarioService } from '../services/horario.service';
import { GruposService } from '../../grupos/services/grupos.service';
import { CargaService } from '../../services/carga.service';
import { MateriaService } from '../../materias/materia.service';
import { Ficha } from '../../shared/tablero.component';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-vista-visualizar-horario',
  templateUrl: './vista-visualizar-horario.component.html',
  styleUrl: './vista-visualizar-horario.component.css'
})
export class VistaVisualizarHorarioComponent implements OnInit {
  horarioGroup: IHorarioShow[] = []
  horario: (Ficha | null)[][] = Array.from({ length: 10 }, () => Array(5).fill(null));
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
    private route: ActivatedRoute,
    private esperas: CargaService,
    private matServ: MateriaService,
    private router: Router
  ){}

  ngOnInit(): void {
    const id: string = this.route.snapshot.paramMap.get('id') || ''
    
    if (id) {
      this.matServ.getAll().subscribe(); // fija los colores del catálogo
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
      this.esperas.primera('tablero', this.horServ.getHorario(id)).subscribe({
        next: (response) => {
          this.horarioGroup = response;
          this.isLoading = false;
          
          // Re-populate the 2D grid once
          this.horario = Array.from({ length: 10 }, () => Array(5).fill(null));
          this.horarioGroup.forEach(sch => {
            if (sch.hour >= 1 && sch.hour <= 10 && sch.day >= 1 && sch.day <= 5) {
              this.horario[sch.hour - 1][sch.day - 1] = { materia: sch.subject, detalle: sch.teacher };
            }
          });
        },
        error: (error) => {
          this.isLoading = false;
          this.toastService.showError('No se pudo cargar el horario escolar.');
          console.error('Error al obtener el horario:', error);
        }
      });
    }
  }

  /** Deja elegido este grupo antes de ir a armar su horario */
  modificar(): void {
    localStorage.setItem('group', this.grupoSelected.id.toString());
    this.router.navigate(['/addmat']);
  }

  printSchedule(): void {
    window.print();
  }
}
