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
    (caja.querySelector<HTMLElement>('[data-foco], input, select') || this.enfocables()[0])?.focus();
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
    this.previo?.focus?.();
  }
}
