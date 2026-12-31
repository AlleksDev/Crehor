import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ICONOS } from './iconos';

/** Icono decorativo en línea. El texto o el aria-label del control da el significado. */
@Component({
  selector: 'app-icono',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" [innerHTML]="trazo"></svg>`,
  styles: [`:host{display:inline-flex;flex:none;width:1.2em;height:1.2em} svg{width:100%;height:100%}`]
})
export class IconoComponent {
  trazo: SafeHtml = '';

  constructor(private sanitizer: DomSanitizer) {}

  @Input() set n(nombre: string) {
    // Contenido estático del propio repositorio, nunca datos del usuario.
    this.trazo = this.sanitizer.bypassSecurityTrustHtml(ICONOS[nombre] || '');
  }
}
