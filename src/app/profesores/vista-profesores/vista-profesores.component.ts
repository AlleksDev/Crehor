import { Component } from '@angular/core';
import { Iprofesor } from '../interfaces/Iprofesor';
import { ProfesorService } from '../services/profesor.service';
import { EspecialidadService } from '../services/especialidad.service';
import { HorarioService } from '../../horario/services/horario.service';
import { CargaService } from '../../services/carga.service';
import { MateriaService } from '../../materias/materia.service';
import { ColorMateriaService } from '../../shared/color-materia.service';
import { Iespecialidad } from '../interfaces/iespecialidad';

@Component({
  selector: 'app-vista-profesores',
  standalone: false,
  templateUrl: './vista-profesores.component.html',
  styleUrl: './vista-profesores.component.css'
})
export class VistaProfesoresComponent {
  /* ── Estado heredado (no modificar) ── */
  visibleDelete: boolean = false;
  visibleForm: boolean = false;
  i: number = -1;
  profesores: Iprofesor[] = [];
  especialidades: Iespecialidad[] = [];
  teacherId: string = '';

  /* ── Estado de búsqueda y paginación (nuevo) ── */
  searchQuery: string = '';
  currentPage: number = 1;
  readonly pageSize: number = 10;

  isLoading = true;

  /** Horas y materias reales de cada docente, según los horarios guardados */
  carga: Record<number, { horas: number; materias: string[] } | undefined> = {};

  constructor(
    private profServ: ProfesorService,
    private speciServ: EspecialidadService,
    private horServ: HorarioService,
    private matServ: MateriaService,
    private esperas: CargaService,
    public color: ColorMateriaService
  ) {
    this.teacherId = localStorage.getItem('teacherId') || '';
    this.esperas.primera('profesores', this.profServ.getAll()).subscribe({
      next: (response) => {
        // Safe filtering of Coordinator ID 16 instead of unstable shift()
        this.isLoading = false;
        this.recibir(response);
        this.matServ.getAll().subscribe(() => this.cargarHoras());
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error al cargar profesores:', error);
      }
    });

    speciServ.getAll().subscribe({
      next: (response) => {
        this.especialidades = response;
      },
      error: (error) => {
        console.error('Error al cargar especialidades:', error);
      }
    });
  }

  /* ── Método heredado (no modificar) ── */
  changeVisibilityForm(): void {
    this.i = -1;
    this.visibleForm = !this.visibleForm;
  }

  /* ── Nuevos métodos de tabla ── */

  /** Abre el modal de edición para el profesor de la fila seleccionada */
  openEditFromTable(prof: Iprofesor): void {
    this.i = prof.id;
    this.visibleForm = true;
  }

  /** Abre el modal de confirmación de eliminación */
  openDeleteFromTable(prof: Iprofesor): void {
    this.i = prof.id;
    this.visibleDelete = true;
  }

  /** Resuelve el nombre de especialidad por id */
  getEspecialidadName(id: number): string {
    return this.especialidades.find(e => e.id === Number(id))?.name || 'Sin especialidad';
  }

  /** Excluye la cuenta de coordinación (id 16) venga de donde venga la lista */
  recibir(lista: Iprofesor[]): void {
    this.profesores = lista.filter(p => p.id !== 16);
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages;
  }

  private cargarHoras(): void {
    this.profesores.forEach(p => this.horServ.getHorarioByTeacher(p.id.toString()).subscribe({
      next: h => this.carga[p.id] = { horas: h.length, materias: [...new Set(h.map(b => b.subject))] },
      error: err => console.error('Error al cargar horas del docente:', err)
    }));
  }

  /** Profesores filtrados por búsqueda */
  get filteredProfesores(): Iprofesor[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) return this.profesores;
    return this.profesores.filter(p =>
      `${p.name} ${p.lastname}`.toLowerCase().includes(q) ||
      p.degree.toLowerCase().includes(q)
    );
  }

  /** Total de páginas */
  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredProfesores.length / this.pageSize));
  }

  /** Página actual paginada */
  get paginatedProfesores(): Iprofesor[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredProfesores.slice(start, start + this.pageSize);
  }

  /** Navega a una página específica */
  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
  }

  /** Resetea la página al cambiar la búsqueda */
  onSearchChange(): void {
    this.currentPage = 1;
  }
}
