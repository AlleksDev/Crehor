import { Component, OnInit } from '@angular/core';
import { GruposService } from '../grupos/services/grupos.service';
import { ProfesorService } from '../profesores/services/profesor.service';
import { MateriaService } from '../materias/materia.service';
import { EspecialidadService } from '../profesores/services/especialidad.service';
import { forkJoin } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  stats = {
    horarios: 0,
    profesores: 0,
    materias: 0,
    grupos: 0
  };
  username: string = '';
  loading = true;
  todayDate: Date = new Date();

  gradeStats: any[] = [];
  specialtyStats: any[] = [];

  constructor(
    private grpService: GruposService,
    private profService: ProfesorService,
    private matService: MateriaService,
    private espService: EspecialidadService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.username = localStorage.getItem('username') || 'Coordinador';

    forkJoin({
      grupos: this.grpService.getAll(),
      profesores: this.profService.getAll(),
      materias: this.matService.getAll(),
      especialidades: this.espService.getAll()
    }).subscribe({
      next: (res: any) => {
        const totalGrupos = res.grupos ? res.grupos.length : 0;
        const totalHorarios = res.grupos ? res.grupos.filter((g: any) => g.hasSchedule).length : 0;
        const totalProfesores = res.profesores ? res.profesores.length : 0;
        const totalMaterias = res.materias ? res.materias.length : 0;

        this.stats = {
          horarios: totalHorarios,
          profesores: totalProfesores,
          materias: totalMaterias,
          grupos: totalGrupos
        };

        // --- CALCULAR ESTADÍSTICAS POR GRADO ---
        const gradeGroupsMap: { [key: number]: { total: number, scheduled: number } } = {};
        if (res.grupos) {
          res.grupos.forEach((g: any) => {
            const gr = g.grade || 1;
            if (!gradeGroupsMap[gr]) {
              gradeGroupsMap[gr] = { total: 0, scheduled: 0 };
            }
            gradeGroupsMap[gr].total++;
            if (g.hasSchedule) {
              gradeGroupsMap[gr].scheduled++;
            }
          });
        }

        this.gradeStats = Object.keys(gradeGroupsMap).map(key => {
          const gr = parseInt(key, 10);
          const total = gradeGroupsMap[gr].total;
          const scheduled = gradeGroupsMap[gr].scheduled;
          const percent = total > 0 ? Math.round((scheduled / total) * 100) : 0;
          return {
            gradeLabel: `${gr}º Grado`,
            total,
            scheduled,
            percent
          };
        }).sort((a, b) => a.gradeLabel.localeCompare(b.gradeLabel));

        if (this.gradeStats.length === 0) {
          this.gradeStats = [
            { gradeLabel: '1º Grado', total: 3, scheduled: 2, percent: 67 },
            { gradeLabel: '2º Grado', total: 2, scheduled: 2, percent: 100 },
            { gradeLabel: '3º Grado', total: 2, scheduled: 0, percent: 0 }
          ];
        }

        // --- CALCULAR ESTADÍSTICAS POR ESPECIALIDAD ---
        const specialtyCountMap: { [key: number]: number } = {};
        if (res.profesores) {
          res.profesores.filter((p: any) => p.id !== 16).forEach((p: any) => {
            const specId = p.specialism;
            if (specId) {
              specialtyCountMap[specId] = (specialtyCountMap[specId] || 0) + 1;
            }
          });
        }

        const allSpecs = res.especialidades || [
          { id: 1, name: 'Sistemas Computacionales' },
          { id: 2, name: 'Ciencias Básicas' },
          { id: 3, name: 'Diseño Gráfico y UI/UX' },
          { id: 4, name: 'Inteligencia Artificial' }
        ];

        this.specialtyStats = allSpecs.map((sp: any) => {
          const count = specialtyCountMap[sp.id] || 0;
          return {
            name: sp.name,
            count
          };
        }).sort((a: any, b: any) => b.count - a.count);

        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar estadísticas en el Dashboard:', err);
        this.loading = false;
      }
    });
  }

  nuevoHorario(): void {
    this.router.navigate(['/horarios']);
  }

  get completenessPercent(): number {
    if (this.stats.grupos === 0) return 0;
    return Math.round((this.stats.horarios / this.stats.grupos) * 100);
  }
}
