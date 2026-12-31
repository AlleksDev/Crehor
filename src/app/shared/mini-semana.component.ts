import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ColorMateriaService } from './color-materia.service';

interface Bloque { day: number; hour: number; subject: string; }

/** Miniatura de una semana: 5 días por 10 horas, con el color de cada materia. */
@Component({
  selector: 'app-mini-semana',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mini" role="img" [attr.aria-label]="etiqueta" [style.grid-template-rows]="'repeat(' + horas + ', 1fr)'">
      @for (p of pistas; track p) { <i class="pista-dia" [style.grid-column]="p" [style.grid-row]="'1 / -1'"></i> }
      @for (b of bloques; track $index) {
        <i [class]="'b ' + color.clase(b.subject)" [style.grid-column]="b.day" [style.grid-row]="b.hour"></i>
      }
    </div>`,
  styles: [`
    .mini { display: grid; grid-template-columns: repeat(5, 1fr); column-gap: 4px; height: 100%; min-height: 84px; }
    .pista-dia { background: var(--hueco); border-radius: 3px; }
    .b { background: var(--ficha); border-radius: 2px; margin-bottom: 1px; }
  `]
})
export class MiniSemanaComponent {
  @Input() bloques: Bloque[] = [];
  @Input() horas = 10;
  readonly pistas = [1, 2, 3, 4, 5];
  constructor(public color: ColorMateriaService) {}

  get etiqueta(): string {
    const m = new Map<string, number>();
    this.bloques.forEach(b => m.set(b.subject, (m.get(b.subject) || 0) + 1));
    return m.size ? 'Semana: ' + [...m].map(([s, h]) => `${s}, ${h} h`).join('; ') : 'Semana sin clases';
  }
}
