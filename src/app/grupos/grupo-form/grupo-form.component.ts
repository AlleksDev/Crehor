import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { GruposService } from '../services/grupos.service';
import { Igrupo } from '../interfaces/igrupo';
import { mensajeDeError } from '../../services/api';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-grupo-form',
  templateUrl: './grupo-form.component.html',
  styleUrl: './grupo-form.component.css'
})
export class GrupoFormComponent implements OnInit {
  @Input() visible: boolean = false
  @Output() visibleChange = new EventEmitter<boolean>()
  @Input() grupos: Igrupo[] = []
  @Output() gruposChange = new EventEmitter<Igrupo[]>()
  @Input() editingGroup: Igrupo | null = null
  @Output() update = new EventEmitter<boolean>()
  
  grupo: Igrupo = {
    id: 0,
    grade: 0,
    group: '',
    hasSchedule: false
  }

  /** El formulario espera la respuesta: si hay un error, conserva lo escrito */
  guardando = false

  constructor(
    private grpSrv: GruposService,
    private toastService: ToastService
  ){}

  ngOnInit(): void {
    if (this.editingGroup) {
      this.grupo = { ...this.editingGroup };
    }
  }

  changeVisibility(): void {
    this.visibleChange.emit(!this.visible)
  }

  addGrupo(){
    if (this.grupo.grade && this.grupo.group) {
      this.guardando = true;
      if (this.editingGroup) {
        this.grpSrv.edit(this.editingGroup.id, this.grupo).subscribe(
          (respuesta) => {
            this.toastService.showSuccess(`¡Grupo ${this.grupo.grade}º ${this.grupo.group} modificado con éxito!`);
            this.update.emit(true);
            this.visibleChange.emit(false);
          },
          (error) => {
            this.guardando = false;
            this.toastService.showError(mensajeDeError(error, 'Ocurrió un error al intentar modificar el grupo.'));
            console.error('Error al editar el grupo:', error);
          }
        );
      } else {
        this.grpSrv.add(this.grupo).subscribe(
          (respuesta) => {
            this.toastService.showSuccess(`¡Grupo ${this.grupo.grade}º ${this.grupo.group} agregado con éxito!`);
            this.grupos.push(respuesta);
            this.gruposChange.emit(this.grupos);
            this.update.emit(true);
            this.visibleChange.emit(false);
          },
          (error) => {
            this.guardando = false;
            this.toastService.showError(mensajeDeError(error, 'Ocurrió un error al intentar agregar el grupo.'));
            console.error('Error al agregar el grupo:', error);
          }
        );
      }
    } else {
      this.toastService.showWarning('Por favor, completa todos los campos del grupo.');
    }
  }
}
