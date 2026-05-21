import { Component, OnInit } from '@angular/core';
import { Igrupo } from '../../grupos/interfaces/igrupo';
import { Router } from '@angular/router';
import { GruposService } from '../../grupos/services/grupos.service';
import { ToastService } from '../../services/toast.service';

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

  constructor(
    private router: Router, 
    private grpServ: GruposService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadGroups();
  }

  loadGroups(): void {
    this.isLoading = true;
    this.grpServ.getAll().subscribe({
      next: (data) => {
        this.grupos = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error al obtener los grupos:', error);
        this.toastService.showError('No se pudieron obtener los grupos para listar los horarios.');
        this.isLoading = false;
      }
    });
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
      `${g.grade}o ${g.group}`.toLowerCase().includes(query) ||
      (g.grade ? g.grade.toString() : '').includes(query) ||
      g.group.toLowerCase().includes(query)
    );
  }

  goToPage(grupo: Igrupo): void {
    localStorage.setItem('group', grupo.id.toString());
    if (!grupo.hasSchedule) {
      this.toastService.showInfo(`Iniciando creación de horario para ${grupo.grade}°${grupo.group}`);
      this.router.navigate(['/addmat']);
    } else {
      this.toastService.showInfo(`Cargando visor de horario para ${grupo.grade}°${grupo.group}`);
      this.router.navigate(['/horario', grupo.id]);
    }
  }

  designNewSchedule(grupo: Igrupo): void {
    localStorage.setItem('group', grupo.id.toString());
    this.toastService.showInfo(`Rediseñando horario para ${grupo.grade}°${grupo.group}`);
    this.router.navigate(['/addmat']);
  }
}
