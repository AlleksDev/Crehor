import { Component } from '@angular/core';
import { Iprofesor } from '../interfaces/Iprofesor';
import { ProfesorService } from '../services/profesor.service';
import { EspecialidadService } from '../services/especialidad.service';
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
  readonly pageSize: number = 5;

  /* ── Mock data para preview sin API ── */
  readonly mockProfesores: Iprofesor[] = [
    { id: 1,  name: 'Carlos',   lastname: 'Ramírez',   phone: '555-1234', specialism: 1, degree: 'Licenciatura' },
    { id: 2,  name: 'María',    lastname: 'González',  phone: '555-2345', specialism: 2, degree: 'Maestría'     },
    { id: 3,  name: 'Luis',     lastname: 'Herrera',   phone: '555-3456', specialism: 1, degree: 'Doctorado'    },
    { id: 4,  name: 'Ana',      lastname: 'Torres',    phone: '555-4567', specialism: 3, degree: 'Licenciatura' },
    { id: 5,  name: 'Roberto',  lastname: 'Díaz',      phone: '555-5678', specialism: 2, degree: 'Maestría'     },
    { id: 6,  name: 'Sofía',    lastname: 'Morales',   phone: '555-6789', specialism: 3, degree: 'Licenciatura' },
  ];

  readonly mockEspecialidades: Iespecialidad[] = [
    { id: 1, name: 'Matemáticas' },
    { id: 2, name: 'Física'      },
    { id: 3, name: 'Química'     },
  ];

  constructor(private profServ: ProfesorService, private speciServ: EspecialidadService) {
    this.teacherId = localStorage.getItem('teacherId') || '';
    profServ.getAll().subscribe({
      next: (response) => {
        // Safe filtering of Coordinator ID 16 instead of unstable shift()
        this.profesores = response.filter((p: any) => p.id !== 16);
        console.log('Profesores cargados:', this.profesores);
      },
      error: (error) => {
        console.error('Error al cargar profesores:', error);
      }
    });

    speciServ.getAll().subscribe({
      next: (response) => {
        this.especialidades = response;
        console.log('Especialidades cargadas:', this.especialidades);
      },
      error: (error) => {
        console.error('Error al cargar especialidades:', error);
      }
    });
  }

  /* ── Método heredado (no modificar) ── */
  changeVisibilityForm(): void {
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
    const lista = this.especialidades.length > 0 ? this.especialidades : this.mockEspecialidades;
    const esp = lista.find(e => e.id === id);
    return esp ? esp.name : '—';
  }

  /** Lista fuente: datos reales si existen, mock en caso contrario */
  get displayProfesores(): Iprofesor[] {
    return this.profesores.length > 0 ? this.profesores : this.mockProfesores;
  }

  /** Profesores filtrados por búsqueda */
  get filteredProfesores(): Iprofesor[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) return this.displayProfesores;
    return this.displayProfesores.filter(p =>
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

  /** Array de números de página para el template */
  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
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
