import { despedir, sinMovimiento } from './salida';
import { AfterViewInit, Directive, ElementRef, EventEmitter, HostListener, OnDestroy, Output } from '@angular/core';

/** Comportamiento de diálogo: foco atrapado, Escape, clic en el fondo y foco devuelto al cerrar. */
@Directive({
  selector: '[appDialogo]',
  standalone: true,
  host: { role: 'dialog', 'aria-modal': 'true' }
})
export class DialogoDirective implements AfterViewInit, OnDestroy {
  @Output('appDialogo') cerrar = new EventEmitter<void>();
  private previo = document.activeElement as HTMLElement | null;

  constructor(private el: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    const caja = this.el.nativeElement;
    caja.setAttribute('aria-label', caja.querySelector('h2')?.textContent?.trim() || 'Diálogo');
    // Sin desplazar: la hoja todavía viene subiendo y el navegador intentaría alcanzarla
    (caja.querySelector<HTMLElement>('[data-foco], input, select') || this.enfocables()[0])?.focus({ preventScroll: true });
    // Compensa la barra de desplazamiento para que la página no brinque
    document.body.style.paddingRight = `${innerWidth - document.documentElement.clientWidth}px`;
    document.body.style.overflow = 'hidden';
  }

  @HostListener('mousedown', ['$event'])
  fondo(e: MouseEvent): void {
    if (e.target === this.el.nativeElement) this.cerrar.emit();
  }

  @HostListener('keydown', ['$event'])
  teclas(e: KeyboardEvent): void {
    if (e.key === 'Escape') { e.stopPropagation(); this.cerrar.emit(); }
    if (e.key !== 'Tab') return;
    const f = this.enfocables();
    if (!f.length) return;
    const primero = f[0], ultimo = f[f.length - 1];
    if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
  }

  private enfocables(): HTMLElement[] {
    return Array.from(this.el.nativeElement.querySelectorAll<HTMLElement>('button:not(:disabled), input, select, a[href]'));
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    const hoja = innerWidth <= 600;
    despedir(this.el.nativeElement, c => {
      const caja = c.firstElementChild as HTMLElement;
      caja.style.animation = 'none';
      const final = sinMovimiento() ? 'none' : hoja ? 'translateY(100%)' : 'scale(.97)';
      return [
        c.animate({ backgroundColor: ['rgba(4, 13, 45, .62)', 'rgba(4, 13, 45, 0)'] }, { duration: 200, easing: 'ease', fill: 'forwards' }),
        caja.animate({ transform: ['none', final], opacity: hoja && !sinMovimiento() ? [1, 1] : [1, 0] }, { duration: 200, easing: hoja ? 'cubic-bezier(.32, .72, 0, 1)' : 'cubic-bezier(.23, 1, .32, 1)', fill: 'forwards' })
      ];
    });
    this.previo?.focus?.({ preventScroll: true });
  }
}
