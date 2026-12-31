import { Component, Input, Output, EventEmitter } from '@angular/core';
import { MateriaService } from '../materia.service';
import { mensajeDeError } from '../../services/api';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-confirmar-delete-materia',
  templateUrl: './confirmar-delete-materia.component.html',
  styleUrl: './confirmar-delete-materia.component.css'
})

export class ConfirmarDeleteMateriaComponent {
  @Input() visible: boolean = true
  @Output() visibleChange = new EventEmitter<boolean>()
  @Input() i: number = -1
  @Output() iChange = new EventEmitter<number>()
  @Input() update: boolean = true
  @Output() updateChange = new EventEmitter<boolean>()

  constructor(
    private matServ: MateriaService,
    private toastService: ToastService
  ) {}

  cancel(): void {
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
    this.matServ.delete(this.i).subscribe({
      next: (response) => {
        this.toastService.showSuccess('Materia eliminada con éxito.');
        this.updateChange.emit(true);
        this.cerrar();
      },
      error: (error) => {
        this.toastService.showError(mensajeDeError(error, 'Ocurrió un error al intentar eliminar la materia.'));
        this.cerrar();
        console.error('Error al eliminar materia:', error);
      }
    });
  }
} 