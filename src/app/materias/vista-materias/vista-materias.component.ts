import { Component } from '@angular/core';
import { Imateria } from '../interfaces/imateria';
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

  constructor(private matServ: MateriaService) { 
    this.teacherId=localStorage.getItem('teacherId') || ''
    this.matServ.getAll().subscribe(
      response => {
        this.materias = response
        console.log('Exitito', response);
        
      },
      error => {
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
          console.log('Exitito', response);
          
        },
        error => {
          console.log('Error al obtener las materias', error);
        }
      )
    }
    this.update = false
  }
}