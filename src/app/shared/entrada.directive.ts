import { AfterViewInit, Directive, ElementRef, OnDestroy } from '@angular/core';

/**
 * Los hijos directos entran uno tras otro cuando la sección termina de cargar.
 * La clase se retira al terminar: filtrar o editar después no vuelve a animar nada.
 */
@Directive({ selector: '[appEntrada]', standalone: true, host: { class: 'entra' } })
export class EntradaDirective implements AfterViewInit, OnDestroy {
  private reloj = 0;
  constructor(private el: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    this.reloj = window.setTimeout(() => this.el.nativeElement.classList.remove('entra'), 900);
  }
  ngOnDestroy(): void { clearTimeout(this.reloj); }
}
