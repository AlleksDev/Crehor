import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Estructura de cada pantalla mientras llegan sus datos. Ocupa lo mismo que el contenido final. */
@Component({
  selector: 'app-esqueleto',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="solo-lector" role="status">{{ mensaje }}</span>
    <div [class]="'e e--' + tipo" aria-hidden="true">
      @switch (tipo) {
        @case ('tabla') {
          @for (f of lista(filas); track f) {
            <div class="fila" [style.--i]="f"><i style="width: 34%"></i><i style="width: 52%"></i><i style="width: 64%"></i><i style="width: 40%"></i></div>
          }
        }
        @case ('hojas') {
          @for (f of lista(filas); track f) {
            <div class="hoja" [style.--i]="f">
              <div class="par"><i class="titulo"></i><i class="chip"></i></div>
              <div class="semana"><i></i><i></i><i></i><i></i><i></i></div>
              <i style="width: 60%"></i><i class="boton"></i>
            </div>
          }
        }
        @case ('tablero') {
          <div class="dias"><i></i><i></i><i></i><i></i><i></i></div>
          @for (f of lista(6); track f) {
            <div class="horas" [style.--i]="f">
              @for (c of lista(5); track c) { <b [class.con]="(f + c * 2) % 4 < 2"></b> }
            </div>
          }
        }
        @case ('lista') {
          @for (f of lista(filas); track f) {
            <div class="opcion" [style.--i]="f"><i style="width: 62%"></i><i style="width: 40%"></i></div>
          }
        }
        @case ('panel') {
          <div class="rejilla">
            <div class="caja">
              <i class="titulo"></i>
              @for (f of lista(6); track f) { <div class="calor" [style.--i]="f"><b></b><b></b><b></b><b></b><b></b></div> }
            </div>
            <div class="caja">
              <i class="titulo"></i>
              @for (f of lista(4); track f) { <div class="par" [style.--i]="f"><i style="width: 24%"></i><b></b><b></b></div> }
            </div>
            <div class="caja">
              <i class="titulo"></i>
              @for (f of lista(5); track f) { <div class="barra" [style.--i]="f"><i></i><b [style.width.%]="86 - f * 14"></b></div> }
            </div>
            <div class="caja">
              <i class="titulo"></i>
              @for (f of lista(4); track f) { <div class="barra" [style.--i]="f"><i></i><b [style.width.%]="80 - f * 16"></b></div> }
            </div>
          </div>
        }
      }
    </div>`,
  styleUrl: './esqueleto.component.css'
})
export class EsqueletoComponent {
  @Input() tipo: 'tabla' | 'hojas' | 'tablero' | 'lista' | 'panel' = 'tabla';
  @Input() filas = 6;
  @Input() mensaje = 'Cargando';
  lista(n: number): number[] { return Array.from({ length: n }, (_, i) => i); }
}
