import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IconoComponent } from './icono.component';
import { ColorMateriaService } from './color-materia.service';

export interface Ficha { materia: string; detalle?: string; }
export interface Candidata { materia: string; }

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

/**
 * Tablero semanal. Lo usan el armado, el horario del grupo, el del docente y la portada.
 * Las horas seguidas de una misma clase se dibujan como una sola ficha.
 */
@Component({
  selector: 'app-tablero',
  standalone: true,
  imports: [IconoComponent],
  templateUrl: './tablero.component.html',
  styleUrl: './tablero.component.css'
})
export class TableroComponent {
  @Input() celdas: (Ficha | null)[][] = [];
  @Input() descripcion = 'Horario semanal';
  @Input() horaInicial = 7;
  @Input() editable = false;
  @Input() candidata: Candidata | null = null;
  /** Claves "fila-columna" en las que el docente elegido no está disponible, con el motivo. */
  @Input() ocupadas: Map<string, string> = new Map();
  /** Quita las horas vacías del final (vista de lectura e impresión). */
  @Input() recortar = false;
  @Output() celda = new EventEmitter<{ fila: number; col: number }>();

  readonly dias = DIAS;
  dia = Math.min(Math.max(new Date().getDay() - 1, 0), 4) % 5;

  constructor(public color: ColorMateriaService) {
    if ([0, 6].includes(new Date().getDay())) this.dia = 0;
  }

  get filas(): (Ficha | null)[][] {
    if (!this.recortar) return this.celdas;
    let ultima = 0;
    this.celdas.forEach((f, i) => { if (f.some(c => c)) ultima = i; });
    return this.celdas.slice(0, Math.max(ultima + 1, 6));
  }

  hora(i: number): string { return `${this.horaInicial + i}:00`; }

  igual(f: number, c: number, df: number): boolean {
    const a = this.filas[f]?.[c], b = this.filas[f + df]?.[c];
    return !!a && !!b && a.materia === b.materia && a.detalle === b.detalle;
  }

  motivo(f: number, c: number): string | undefined {
    return this.candidata ? this.ocupadas.get(`${f}-${c}`) : undefined;
  }

  etiqueta(f: number, c: number, x: Ficha | null): string {
    const cuando = `${this.dias[c]} ${this.hora(f)}`;
    if (x) return `${cuando}: ${x.materia}${x.detalle ? ', ' + x.detalle : ''}. Quitar esta hora`;
    const m = this.motivo(f, c);
    if (m) return `${cuando}: Ocupado. ${m}`;
    return this.candidata ? `${cuando}: colocar ${this.candidata.materia}` : `${cuando}: libre`;
  }

  horasDelDia(c: number): number { return this.celdas.filter(f => f[c]).length; }
}
