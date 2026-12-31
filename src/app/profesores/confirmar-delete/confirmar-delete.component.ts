import { Component, Input, Output, EventEmitter } from '@angular/core';
import { ProfesorService } from '../services/profesor.service';
import { Iprofesor } from '../interfaces/Iprofesor';
import { mensajeDeError } from '../../services/api';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-confirmar-delete',
  templateUrl: './confirmar-delete.component.html',
  styleUrl: './confirmar-delete.component.css'
})
export class ConfirmarDeleteComponent {
  @Input() visible: boolean = true
  @Output() visibleChange = new EventEmitter<boolean>()
  @Input() i:number = -1
  @Output() iChange = new EventEmitter<number>()
  @Input() profesores: Iprofesor[] = []
  @Output() profesoresChange = new EventEmitter<Iprofesor[]>()

  constructor(
    private profServ: ProfesorService,
    private toastService: ToastService
  ) {}

  cancel():void {
    this.visibleChange.emit(!this.visible)
    this.iChange.emit(-1)
  }

  borrando = false

  /** Se cierra al tener respuesta; antes, la lista no se enteraría del cambio */
  private cerrar(): void {
    this.iChange.emit(-1);
    this.visibleChange.emit(false);
  }

  confirmDelete(): void {
    this.borrando = true;
    this.profServ.delete(this.i).subscribe({
      next: (response) => {
        this.toastService.showSuccess('Profesor eliminado con éxito.');
        const updatedList = this.profesores.filter(p => p.id !== this.i);
        this.profesoresChange.emit(updatedList);
        this.cerrar();
      },
      error: (error) => {
        this.toastService.showError(mensajeDeError(error, 'Ocurrió un error al intentar eliminar el profesor.'));
        this.cerrar();
        console.error('Error al eliminar:', error);
      }
    });
  }
} 
