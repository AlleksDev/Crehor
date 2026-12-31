import { Component } from '@angular/core';
import { Imateria } from '../interfaces/imateria';
import { CargaService } from '../../services/carga.service';
import { MateriaService } from '../materia.service';
@Component({
  selector: 'app-vista-materias',
  standalone: false,
  templateUrl: './vista-materias.component.html',
  styleUrl: './vista-materias.component.css'
})
export class VistaMateriasComponent {
  teacherId: string = ''
  update: boolean= false
  visibleDelete: boolean = false
  visibleForm: boolean = false
  i: number = -1
  materias: Imateria[] = []
  searchQuery: string = ''
  isLoading: boolean = true

  constructor(private matServ: MateriaService, private esperas: CargaService) { 
    this.teacherId=localStorage.getItem('teacherId') || ''
    this.esperas.primera('materias', this.matServ.getAll()).subscribe(
      response => {
        this.materias = response
        this.isLoading = false
      },
      error => {
        this.isLoading = false
        console.log('Error al obtener las materias', error);
      }
    )
  }

  get filteredMaterias(): Imateria[] {
    if (!this.searchQuery.trim()) {
      return this.materias;
    }
    const query = this.searchQuery.toLowerCase().trim();
    return this.materias.filter(mat => 
      mat.name.toLowerCase().includes(query) || 
      (mat.grade && mat.grade.toString().toLowerCase().includes(query))
    );
  }

  get activas(): number {
    return this.materias.filter(m => String(m.state) === 'true' || String(m.state) === '1').length;
  }

  get porGrado(): { grado: number; materias: Imateria[] }[] {
    const lista = this.filteredMaterias;
    if (lista === this.previa.lista || (lista.length === this.previa.lista.length && lista.every((m, k) => m === this.previa.lista[k]))) {
      return this.previa.grupos;
    }
    const mapa = new Map<number, Imateria[]>();
    lista.forEach(m => mapa.set(m.grade, [...(mapa.get(m.grade) || []), m]));
    const grupos = [...mapa].sort((a, b) => a[0] - b[0]).map(([grado, materias]) => ({ grado, materias }));
    this.previa = { lista, grupos };
    return grupos;
  }
  private previa: { lista: Imateria[]; grupos: { grado: number; materias: Imateria[] }[] } = { lista: [], grupos: [] };

  changeVisibility(): void {
    this.visibleForm = !this.visibleForm;
    if (this.visibleForm) {
      this.i = -1; // Reset editing index when opening blank form
    }
  }

  ngDoCheck(): void {
    if (this.update) {
      this.matServ.getAll().subscribe(
        response => {
          this.materias = response
        },
        error => {
          console.log('Error al obtener las materias', error);
        }
      )
    }
    this.update = false
  }
}