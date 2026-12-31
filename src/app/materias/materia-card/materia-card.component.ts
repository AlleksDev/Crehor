import { Component, Input, Output, EventEmitter } from '@angular/core';
import { MateriaService } from '../materia.service';
import { ColorMateriaService } from '../../shared/color-materia.service';
@Component({
  selector: 'app-materia-card',
  templateUrl: './materia-card.component.html',
  styleUrl: './materia-card.component.css'
})
export class MateriaCardComponent {
  @Input() visibleDelete:boolean = false
  @Output() visibleDeleteChange = new EventEmitter<boolean>()
  @Output() visibleChange = new EventEmitter<boolean>()
  @Output() iChange = new EventEmitter<number>()
  @Input() visible:boolean = false
  @Input() i:number = -1
  @Input() nombre: string = ''
  @Input() id: number = 0
  @Input() creditos: number = 0
  @Input() grado: number = 0
  @Input() horas: number = 0
  @Input() activa: boolean | string = true

  teacherId: string = ''

  constructor(private matServ: MateriaService, public color: ColorMateriaService) {
    this.teacherId = localStorage.getItem('teacherId') || '';
  }

  get estaActiva(): boolean {
    return String(this.activa) === 'true' || String(this.activa) === '1';
  }

  openDelete(): void {
    this.i = this.id
    this.visibleDeleteChange.emit(!this.visibleDelete);
    this.iChange.emit(this.i); // emite el valor actualizado
  }

  openEdit(): void {
    this.i = this.id
    this.visibleChange.emit(!this.visible);
    this.iChange.emit(this.i);
  }
}
