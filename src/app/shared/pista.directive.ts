import { Directive, ElementRef, HostListener, Input, OnDestroy } from '@angular/core';

/** Globo de ayuda para marcas de gráfica. Responde a puntero y a foco de teclado. */
@Directive({ selector: '[appPista]', standalone: true })
export class PistaDirective implements OnDestroy {
  @Input('appPista') texto: string | null = '';
  private globo: HTMLElement | null = null;

  constructor(private el: ElementRef<HTMLElement>) {}

  @HostListener('pointerenter') @HostListener('focus')
  mostrar(): void {
    this.ocultar();
    if (!this.texto) return;
    const g = document.createElement('div');
    g.className = 'pista';
    g.setAttribute('role', 'tooltip');
    g.textContent = this.texto;
    document.body.appendChild(g);
    const r = this.el.nativeElement.getBoundingClientRect();
    const w = g.offsetWidth, h = g.offsetHeight;
    const x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8);
    const y = r.top - h - 8 < 8 ? r.bottom + 8 : r.top - h - 8;
    g.style.left = `${x}px`;
    g.style.top = `${y}px`;
    this.globo = g;
  }

  @HostListener('pointerleave') @HostListener('blur') @HostListener('click')
  @HostListener('window:scroll') @HostListener('document:keydown.escape')
  ocultar(): void {
    this.globo?.remove();
    this.globo = null;
  }

  ngOnDestroy(): void { this.ocultar(); }
}
