import { Component, OnInit } from '@angular/core';
import { Igrupo } from '../../grupos/interfaces/igrupo';
import { Router } from '@angular/router';
import { GruposService } from '../../grupos/services/grupos.service';
import { ToastService } from '../../services/toast.service';
import { HorarioService } from '../services/horario.service';
import { CargaService } from '../../services/carga.service';
import { MateriaService } from '../../materias/materia.service';
import { IHorarioShow } from '../interfaces/i-horario-show';

@Component({
  selector: 'app-vista-horarios',
  standalone: false,
  templateUrl: './vista-horarios.component.html',
  styleUrl: './vista-horarios.component.css'
})
export class VistaHorariosComponent implements OnInit {
  grupos: Igrupo[] = [];
  searchQuery: string = '';
  isLoading: boolean = true;
  /** Bloques de cada grupo para dibujar su miniatura */
  semanas: Record<number, IHorarioShow[]> = {};

  constructor(
    private router: Router, 
    private grpServ: GruposService,
    private toastService: ToastService,
    private horServ: HorarioService,
    private matServ: MateriaService,
    private esperas: CargaService
  ) {}

  ngOnInit(): void {
    this.loadGroups();
  }

  loadGroups(): void {
    this.isLoading = true;
    this.esperas.primera('horarios', this.grpServ.getAll()).subscribe({
      next: (data) => {
        // Primero lo que falta por hacer
        this.grupos = [...data].sort((a: Igrupo, b: Igrupo) => Number(a.hasSchedule) - Number(b.hasSchedule));
        this.isLoading = false;
        // El catálogo fija el color de cada materia antes de pintar las miniaturas
        this.matServ.getAll().subscribe(() => {
          this.grupos.filter(g => g.hasSchedule).forEach(g =>
            this.horServ.getHorario(g.id.toString()).subscribe(h => this.semanas[g.id] = h)
          );
        });
      },
      error: (error) => {
        console.error('Error al obtener los grupos:', error);
        this.toastService.showError('No se pudieron obtener los grupos para listar los horarios.');
        this.isLoading = false;
      }
    });
  }

  docentes(g: Igrupo): number {
    return new Set((this.semanas[g.id] || []).map(b => b.teacher)).size;
  }

  getGroupsWithSchedule(): number {
    return this.grupos.filter(g => g.hasSchedule).length;
  }

  getGroupsWithoutSchedule(): number {
    return this.grupos.filter(g => !g.hasSchedule).length;
  }

  get filteredGrupos(): Igrupo[] {
    if (!this.searchQuery) return this.grupos;
    const query = this.searchQuery.toLowerCase();
    return this.grupos.filter(g => 
      `${g.grade}${g.group}`.toLowerCase().includes(query.replace(/[\s°ºo]/g, '')) ||
      (g.grade ? g.grade.toString() : '').includes(query) ||
      g.group.toLowerCase().includes(query)
    );
  }

  goToPage(grupo: Igrupo): void {
    localStorage.setItem('group', grupo.id.toString());
    if (!grupo.hasSchedule) {
      this.router.navigate(['/addmat']);
    } else {
      this.router.navigate(['/horario', grupo.id]);
    }
  }

  designNewSchedule(grupo: Igrupo): void {
    localStorage.setItem('group', grupo.id.toString());
    this.router.navigate(['/addmat']);
  }
}
