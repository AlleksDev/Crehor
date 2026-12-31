import { Iprofesor } from './../interfaces/Iprofesor';
import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { ProfesorService } from '../services/profesor.service';
import { Iespecialidad } from '../interfaces/iespecialidad';
import { EspecialidadService } from '../services/especialidad.service';
import { mensajeDeError } from '../../services/api';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-form-profesor',
  templateUrl: './form-profesor.component.html',
  styleUrl: './form-profesor.component.css'
})
export class FormProfesorComponent implements OnInit {
  @Input() i: number = -1
  @Output() iChange = new EventEmitter<number>()
  @Input() visible: boolean = true
  @Output() visibleChange = new EventEmitter<boolean>()
  especialidades!: Iespecialidad[]
  @Input() profesores: Iprofesor[] = []
  @Output() profesoresChange = new EventEmitter<Iprofesor[]>()
  password: string = ''
  @Input() prof: Iprofesor = {
    id: 0,
    name: '',
    lastname: '',
    phone: '',
    specialism: 0,
    degree: ''
  }

  /** El formulario espera la respuesta: si hay un error, conserva lo escrito */
  guardando = false

  constructor(
    private profServ: ProfesorService, 
    private espServ: EspecialidadService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.espServ.getAll().subscribe({
      next: (response) => {
        this.especialidades = response;
      },
      error: (error) => {
        console.error('Error al cargar especialidades en formulario:', error);
      }
    });

    this.profServ.getAll().subscribe({
      next: (response) => {
        this.profesores = response;
        this.loadProfessorToEdit();
      },
      error: (error) => {
        console.error('Error al cargar profesores en formulario:', error);
      }
    });
  }

  private loadProfessorToEdit() {
    if (this.i >= 0) {
      const match = this.profesores.find(p => p.id === this.i);
      if (match) {
        this.prof = { ...match };
      }
    }
  }
  
  changeVisibility(): void {
    this.visibleChange.emit(!this.visible);
  }

  clickButton(): number {
    let auxProf: Iprofesor = {
      id: this.prof.id,
      name: this.prof.name,
      lastname: this.prof.lastname,
      phone: this.prof.phone,
      specialism: Number(this.prof.specialism),
      degree: this.prof.degree
    }

    // Validation
    const hasRequiredFields = auxProf.name && auxProf.lastname && auxProf.phone && auxProf.specialism && auxProf.degree;
    
    if (this.i < 0) {
      if (!this.password || !hasRequiredFields) {
        this.toastService.showWarning("Por favor, completa todos los campos del docente (incluyendo contraseña).");
        return 0;
      }

      this.guardando = true;
      this.profServ.add(auxProf, this.password).subscribe({
        next: (respuesta) => {
          this.toastService.showSuccess(respuesta.username
            ? `${respuesta.name} ya puede entrar con ${respuesta.username}`
            : 'Profesor registrado con éxito.');
          this.profesores = [...this.profesores, respuesta];
          this.profesoresChange.emit(this.profesores);
          this.iChange.emit(-1);
          this.visibleChange.emit(false);
        },
        error: (error) => {
          this.guardando = false;
          this.toastService.showError(mensajeDeError(error, 'Error al registrar el profesor.'));
          console.error('Error al agregar:', error);
        }
      });
    } else {
      if (!hasRequiredFields) {
        this.toastService.showWarning("Por favor, completa todos los campos requeridos del docente.");
        return 0;
      }

      this.guardando = true;
      this.profServ.edit(this.i, auxProf).subscribe({
        next: (response) => {
          this.toastService.showSuccess('Profesor actualizado con éxito.');
          const idx = this.profesores.findIndex(p => p.id === auxProf.id);
          if (idx !== -1) {
            this.profesores[idx] = response;
          } else {
            this.profesores[this.i] = response;
          }
          this.profesoresChange.emit([...this.profesores]);
          this.iChange.emit(-1);
          this.visibleChange.emit(false);
        },
        error: (error) => {
          this.guardando = false;
          this.toastService.showError(mensajeDeError(error, 'Error al actualizar el profesor.'));
          console.error(error);    
        }
      });
    }
    return 0;
  }
}