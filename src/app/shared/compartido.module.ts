import { NgModule } from '@angular/core';
import { IconoComponent } from './icono.component';
import { TableroComponent } from './tablero.component';
import { MiniSemanaComponent } from './mini-semana.component';
import { PistaDirective } from './pista.directive';
import { DialogoDirective } from './dialogo.directive';
import { BotonTemaComponent } from './boton-tema.component';

const PIEZAS = [IconoComponent, TableroComponent, MiniSemanaComponent, PistaDirective, DialogoDirective, BotonTemaComponent];

@NgModule({ imports: PIEZAS, exports: PIEZAS })
export class CompartidoModule {}
