import { Component, Input } from '@angular/core';
import { IconoComponent } from './icono.component';
import { TemaService } from './tema.service';

@Component({
  selector: 'app-boton-tema',
  standalone: true,
  imports: [IconoComponent],
  template: `
    <button type="button" class="boton-tema" (click)="tema.alternar()"
      [attr.aria-label]="'Cambiar a ' + destino" [title]="'Cambiar a ' + destino">
      <app-icono [n]="oscuro ? 'sol' : 'luna'"></app-icono>
      @if (conTexto) { <span>{{ oscuro ? 'Modo claro' : 'Modo oscuro' }}</span> }
    </button>`
})
export class BotonTemaComponent {
  @Input() conTexto = false;
  constructor(public tema: TemaService) {}
  get oscuro(): boolean { return this.tema.tema() === 'dark'; }
  get destino(): string { return this.oscuro ? 'modo claro' : 'modo oscuro'; }
}
