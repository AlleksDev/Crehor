import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { Imateria } from '../interfaces/imateria';
import { MateriaService } from '../materia.service';
import { mensajeDeError } from '../../services/api';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-materia-form',
  templateUrl: './materia-form.component.html',
  styleUrl: './materia-form.component.css'
})
export class MateriaFormComponent implements OnInit {
  @Input() i: number = -1
  @Output() iChange = new EventEmitter<number>()
  @Input() visible: boolean = true
  @Output() visibleChange = new EventEmitter<boolean>()
  @Input() materi: Imateria = {
    id: 0,
    name: '',
    credits: 0,
    hours: 0,
    grade: 0,
    state: true
  }
  @Input() materias: Imateria[] = []
  @Output() materiasChange = new EventEmitter<Imateria>()
  
  @Input() update: boolean = true
  @Output() updateChange = new EventEmitter<boolean>()

  /** El formulario espera la respuesta: si hay un error, conserva lo escrito */
  guardando = false

  constructor(
    private matServ: MateriaService,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    this.matServ.getAll().subscribe({
      next: (response) => {
        this.materias = response;
        this.loadSubjectToEdit();
      },
      error: (error) => {
        console.error('Error al cargar materias en formulario:', error);
      }
    });
  }

  private loadSubjectToEdit(): void {
    if (this.i >= 0) {
      const match = this.materias.find(m => m.id === this.i);
      if (match) {
        this.materi = { ...match };
      }
    }
  }

  changeVisibility(): void {
    this.visibleChange.emit(!this.visible); 
  }

  clickButton(): number {
    let auxMat: Imateria = {
      id: 0,
      name: this.materi.name,
      credits: Number(this.materi.credits),
      hours: Number(this.materi.hours),
      grade: Number(this.materi.grade),
      state: this.materi.state === true || String(this.materi.state) === 'true'
    }

    if (!auxMat.name || !auxMat.grade || !auxMat.hours || auxMat.credits === null || auxMat.credits === undefined || auxMat.hours === null || auxMat.hours === undefined) {
      this.toastService.showWarning("Por favor, completa todos los campos obligatorios.");
      return 0;
    }

    this.guardando = true;
    if (this.i < 0) {
      this.matServ.add(auxMat).subscribe({
        next: (response) => {
          this.toastService.showSuccess('Materia registrada con éxito.');
          this.updateChange.emit(true);
          this.iChange.emit(-1);
          this.visibleChange.emit(false);
        },
        error: (error) => {
          this.guardando = false;
          this.toastService.showError(mensajeDeError(error, 'Error al registrar la materia.'));
          console.error(error);
        }
      });
    } else {
      this.matServ.edit(this.i, auxMat).subscribe({
        next: (response) => {
          this.toastService.showSuccess('Materia actualizada con éxito.');
          this.updateChange.emit(true);
          this.iChange.emit(-1);
          this.visibleChange.emit(false);
        },
        error: (error) => {
          this.guardando = false;
          this.toastService.showError(mensajeDeError(error, 'Error al actualizar la materia.'));
          console.error(error);
        }
      });
    }
    return 0;
  }
}
