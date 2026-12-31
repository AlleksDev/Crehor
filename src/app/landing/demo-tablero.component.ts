import { Component } from '@angular/core';
import { TableroComponent, Ficha, DIAS } from '../shared/tablero.component';
import { ColorMateriaService } from '../shared/color-materia.service';
import { IconoComponent } from '../shared/icono.component';

interface Clase { materia: string; docente: string; corto: string; horas: number; ocupada: Record<string, string>; }

/** Tablero de la portada: el mismo componente de la app, con datos de ejemplo y sin guardar nada. */
@Component({
  selector: 'app-demo-tablero',
  standalone: true,
  imports: [TableroComponent, IconoComponent],
  template: `
    <div class="demo">
      <div class="demo__cab">
        <p class="demo__grupo">2°B</p>
        <p class="demo__ej">Ejemplo interactivo: elige una clase y toca una hora</p>
      </div>
      <div class="demo__clases" role="group" aria-label="Clase por colocar">
        @for (c of clases; track c.materia) {
          <button type="button" [attr.aria-pressed]="c === elegida" (click)="elegir(c)">
            <i [class]="'muestra ' + color.clase(c.materia)"></i>
            <span><strong>{{ c.materia }}</strong> <small>{{ puestas(c) }} de {{ c.horas }} h</small></span>
          </button>
        }
      </div>
      <app-tablero class="demo__tablero" [class.entrando]="entrando" descripcion="Horario de ejemplo del grupo 2°B" [celdas]="celdas" [editable]="true"
        [candidata]="elegida" [ocupadas]="ocupadas" (celda)="tocar($event.fila, $event.col)"></app-tablero>
      <p class="demo__msj" [class.choque]="choque" role="status">
        <app-icono [n]="choque ? 'alerta' : completo ? 'ok-circulo' : 'info'"></app-icono>
        <span>{{ mensaje }}</span>
      </p>
    </div>`,
  styleUrl: './demo-tablero.component.css'
})
export class DemoTableroComponent {
  readonly clases: Clase[] = [
    { materia: 'Matemáticas', docente: 'María González', corto: 'M. González', horas: 5, ocupada: { '0-0': '1°A', '1-0': '1°A', '1-2': '3°A', '3-3': '1°A' } },
    { materia: 'Historia', docente: 'Carlos Ramírez', corto: 'C. Ramírez', horas: 4, ocupada: { '0-1': '3°B', '4-4': '1°B' } },
    { materia: 'Biología', docente: 'Ana Torres', corto: 'A. Torres', horas: 4, ocupada: { '2-1': '1°A', '3-1': '1°A' } }
  ];
  elegida: Clase = this.clases[0];
  celdas: (Ficha | null)[][] = Array.from({ length: 5 }, () => Array(5).fill(null));
  choque = false;
  /** Solo la caída inicial va escalonada; lo que coloca la persona responde al instante */
  entrando = true;
  mensaje = 'Las horas rayadas están ocupadas: María González da clase en otro grupo.';

  constructor(public color: ColorMateriaService) {
    // Orden fijo para que los colores de la portada no dependan de la visita
    this.color.registrar(this.clases.map((c, i) => ({ id: i + 1, name: c.materia })));
    const [mate, hist, bio] = this.clases;
    ([[0, 2, bio], [1, 1, hist], [2, 1, hist], [2, 0, mate], [3, 0, mate], [0, 3, bio], [1, 3, bio], [2, 4, mate], [0, 4, hist]] as [number, number, Clase][])
      .forEach(([f, c, x]) => this.celdas[f][c] = this.ficha(x));
  }

  private ficha(c: Clase): Ficha { return { materia: c.materia, detalle: c.corto }; }
  puestas(c: Clase): number { return this.celdas.flat().filter(x => x?.materia === c.materia).length; }
  get completo(): boolean { return this.clases.every(c => this.puestas(c) >= c.horas); }
  get ocupadas(): Map<string, string> {
    return new Map(Object.entries(this.elegida.ocupada).map(([k, g]) => [k, `${this.elegida.docente} da clase en ${g}`]));
  }

  elegir(c: Clase): void {
    this.entrando = false;
    this.elegida = c;
    this.choque = false;
    this.mensaje = `Las horas rayadas están ocupadas: ${c.docente} da clase en otro grupo.`;
  }

  tocar(f: number, c: number): void {
    this.entrando = false;
    const cuando = `el ${DIAS[c].toLowerCase()} a las ${f + 7}:00`;
    this.choque = false;
    const previa = this.celdas[f][c];
    if (previa) {
      this.celdas[f][c] = null;
      this.mensaje = `Quitaste ${previa.materia} ${cuando}.`;
      return;
    }
    const grupo = this.elegida.ocupada[`${f}-${c}`];
    if (grupo) {
      this.choque = true;
      this.mensaje = `No se puede: ${this.elegida.docente} ya da clase en ${grupo} ${cuando}.`;
      return;
    }
    this.celdas[f][c] = this.ficha(this.elegida);
    const falta = this.elegida.horas - this.puestas(this.elegida);
    this.mensaje = this.completo ? 'Listo. 2°B tiene todas sus horas y ningún choque.'
      : falta > 0 ? `${this.elegida.materia} ${cuando}. ${falta === 1 ? 'Falta 1 hora' : `Faltan ${falta} horas`} de esta materia.`
      : falta === 0 ? `${this.elegida.materia} ya tiene sus ${this.elegida.horas} horas. Sigue con otra clase.`
      : `${this.elegida.materia} ya pasó de ${this.elegida.horas} horas. Puedes quitar una ficha.`;
  }
}
