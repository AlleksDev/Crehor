import { AfterViewInit, Directive, DoCheck, ElementRef, OnDestroy } from '@angular/core';
import { despedir, sinMovimiento } from './salida';

/**
 * El aviso se va por donde llegó, sin dejar un hueco repentino.
 * Cuando Angular llama a ngOnDestroy el nodo ya salió de la página, por eso la posición se guarda antes.
 */
@Directive({ selector: '[appSalida]', standalone: true })
export class SalidaDirective implements AfterViewInit, DoCheck, OnDestroy {
  private lugar: { left: number; top: number; width: number } | null = null;

  constructor(private el: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void { requestAnimationFrame(() => this.medir()); }
  ngDoCheck(): void { this.medir(); }

  /** Sin contar transformaciones: a media entrada la posición final ya es esta */
  private medir(): void {
    const el = this.el.nativeElement;
    const pila = el.isConnected && el.parentElement?.getBoundingClientRect();
    if (pila) this.lugar = { left: pila.left + el.offsetLeft, top: pila.top + el.offsetTop, width: el.offsetWidth };
  }

  ngOnDestroy(): void {
    const r = this.lugar;
    if (!r?.width) return;
    const abajo = r.top > innerHeight / 2;
    despedir(this.el.nativeElement, c => {
      Object.assign(c.style, { position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, zIndex: '299', transition: 'none' });
      return [c.animate(
        { opacity: [1, 0], transform: ['none', sinMovimiento() ? 'none' : `translateY(${abajo ? 100 : -100}%)`] },
        { duration: 200, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'forwards' }
      )];
    });
  }
}
