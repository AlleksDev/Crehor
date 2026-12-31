import { Component, OnInit } from '@angular/core';
import { Igrupo } from '../interfaces/igrupo';
import { GruposService } from '../services/grupos.service';
import { HorarioService } from '../../horario/services/horario.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-vista-principal',
  standalone: false,
  templateUrl: './vista-principal.component.html',
  styleUrl: './vista-principal.component.css'
})
export class VistaPrincipalComponent implements OnInit {
  formVisible: boolean = false
  grupos: Igrupo[] = []
  teacherId: string = ''
  searchQuery: string = ''

  editingGroup: Igrupo | null = null
  deleteModalVisible: boolean = false
  selectedGroupForDelete: Igrupo | null = null

  constructor(
    private grpSrv: GruposService,
    private toastService: ToastService,
    private horServ: HorarioService
  ){}

  ngOnInit(){
    this.teacherId = localStorage.getItem('teacherId') || ''
    this.loadGroups();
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

  loadGroups(): void {
    this.grpSrv.getAll().subscribe({
      next: (data) => {
        this.grupos = data;
        // La API no envía horas ni docentes por grupo: se cuentan de su horario
        this.grupos.filter(g => g.hasSchedule).forEach(g =>
          this.horServ.getHorario(g.id.toString()).subscribe(h => {
            g.hours = h.length;
            g.teachers = new Set(h.map(b => b.teacher)).size;
          })
        );
      },
      error: (error) => {
        console.error('Error al obtener los grupos:', error);
        this.toastService.showError('No se pudieron cargar los grupos escolares.');
      }
    });
  }

  changeVisibilityForm(): void {
    this.formVisible = !this.formVisible
    if (!this.formVisible) {
      this.editingGroup = null;
    }
  }

  openEditForm(grupo: Igrupo): void {
    this.editingGroup = grupo;
    this.formVisible = true;
  }

  openAddForm(): void {
    this.editingGroup = null;
    this.formVisible = true;
  }

  openDeleteConfirmation(grupo: Igrupo): void {
    this.selectedGroupForDelete = grupo;
    this.deleteModalVisible = true;
  }

  closeDeleteConfirmation(): void {
    this.selectedGroupForDelete = null;
    this.deleteModalVisible = false;
  }

  confirmDeleteGroup(): void {
    if (this.selectedGroupForDelete) {
      const g = this.selectedGroupForDelete;
      this.grpSrv.delete(g.id).subscribe({
        next: () => {
          this.toastService.showSuccess(`¡Grupo ${g.grade}º ${g.group} eliminado con éxito!`);
          this.loadGroups();
          this.closeDeleteConfirmation();
        },
        error: (error) => {
          console.error('Error al eliminar el grupo:', error);
          this.toastService.showError('Ocurrió un error al intentar eliminar el grupo.');
        }
      });
    }
  }

  handleUpdate(updated: boolean): void {
    if (updated) {
      this.loadGroups();
    }
  }

  getTotalGroups(): number {
    return this.grupos.length;
  }

  getGroupsWithSchedule(): number {
    return this.grupos.filter(g => g.hasSchedule).length;
  }

  getGroupsWithoutSchedule(): number {
    return this.grupos.filter(g => !g.hasSchedule).length;
  }
}
