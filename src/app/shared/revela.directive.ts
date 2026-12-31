import { Directive, ElementRef, NgZone, OnDestroy, OnInit } from '@angular/core';

/**
 * Marca un bloque como "visto" la primera vez que entra en pantalla; su CSS decide qué se mueve.
 * Sin IntersectionObserver o con movimiento reducido no hace nada y el contenido queda visible.
 */
@Directive({ selector: '[appRevela]', standalone: true })
export class RevelaDirective implements OnInit, OnDestroy {
  private vigia?: IntersectionObserver;
  constructor(private el: ElementRef<HTMLElement>, private zona: NgZone) {}

  ngOnInit(): void {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = this.el.nativeElement;
    el.classList.add('revela');
    this.zona.runOutsideAngular(() => {
      this.vigia = new IntersectionObserver(([e]) => {
        // También cuenta lo que quedó arriba, por ejemplo al llegar con un enlace a otra sección
        if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
        el.classList.add('visto');
        this.vigia?.disconnect();
      }, { rootMargin: '0px 0px -14% 0px', threshold: 0.1 });
      this.vigia.observe(el);
    });
  }
  ngOnDestroy(): void { this.vigia?.disconnect(); }
}
