import { Component, OnInit } from '@angular/core';
import { Igrupo } from '../interfaces/igrupo';
import { GruposService } from '../services/grupos.service';
import { CargaService } from '../../services/carga.service';
import { mensajeDeError } from '../../services/api';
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

  isLoading = true
  editingGroup: Igrupo | null = null
  deleteModalVisible: boolean = false
  selectedGroupForDelete: Igrupo | null = null

  constructor(
    private grpSrv: GruposService,
    private toastService: ToastService,
    private carga: CargaService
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

  /** El servidor no maneja fecha de inicio; la columna solo aparece si hay alguna */
  get conFecha(): boolean {
    return this.grupos.some(g => g.startDate);
  }

  loadGroups(): void {
    this.carga.primera('grupos', this.grpSrv.getAll()).subscribe({
      next: (data) => {
        this.grupos = data;
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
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
          this.toastService.showError(mensajeDeError(error, 'Ocurrió un error al intentar eliminar el grupo.'));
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
