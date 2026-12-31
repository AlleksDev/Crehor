import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CompartidoModule } from '../shared/compartido.module';
import { DemoTableroComponent } from './demo-tablero.component';
import { RevelaDirective } from '../shared/revela.directive';
import { UserService } from '../users/services/user.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, CompartidoModule, DemoTableroComponent, RevelaDirective],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css'
})
export class LandingComponent {
  readonly titulo = 'El horario de toda la escuela, sin choques'.split(' ');
  menuAbierto = false;
  readonly anio = new Date().getFullYear();

  readonly secciones = [
    { ancla: 'problema', texto: 'El problema' },
    { ancla: 'como-funciona', texto: 'Cómo funciona' },
    { ancla: 'ventajas', texto: 'Ventajas' },
    { ancla: 'preguntas', texto: 'Preguntas' }
  ];

  /** Dos hojas de cálculo con el mismo docente a la misma hora */
  readonly hojas = [
    { archivo: 'horario 1A.xlsx', filas: [['7:00', 'Español', 'Inglés', 'Español'], ['8:00', 'Mate, González', 'Historia', 'Física'], ['9:00', 'Mate, González', 'Física', 'Inglés'], ['10:00', 'Inglés', 'Español', 'Historia']] },
    { archivo: 'horario 2B final v3.xlsx', filas: [['7:00', 'Historia', 'Biología', 'Inglés'], ['8:00', 'Mate, González', 'Inglés', 'Biología'], ['9:00', 'Español', 'Historia', 'Español'], ['10:00', 'Biología', 'Español', 'Historia']] }
  ];

  readonly semanaDocente = [
    ...[1, 2].map(h => ({ day: 1, hour: h, subject: 'Matemáticas' })), { day: 1, hour: 4, subject: 'Matemáticas' },
    ...[3, 4].map(h => ({ day: 2, hour: h, subject: 'Matemáticas' })), { day: 3, hour: 2, subject: 'Matemáticas' },
    ...[1, 2].map(h => ({ day: 4, hour: h, subject: 'Matemáticas' })), ...[3, 4].map(h => ({ day: 5, hour: h, subject: 'Matemáticas' }))
  ];

  readonly semanaGrupo = [
    ...[1, 2].map(h => ({ day: 1, hour: h, subject: 'Matemáticas' })), ...[3, 4].map(h => ({ day: 1, hour: h, subject: 'Historia' })),
    ...[1, 2, 3].map(h => ({ day: 2, hour: h, subject: 'Biología' })), { day: 2, hour: 5, subject: 'Matemáticas' },
    ...[2, 3].map(h => ({ day: 3, hour: h, subject: 'Matemáticas' })), ...[4, 5].map(h => ({ day: 3, hour: h, subject: 'Biología' })),
    ...[1, 2].map(h => ({ day: 4, hour: h, subject: 'Historia' })), ...[1, 2].map(h => ({ day: 5, hour: h, subject: 'Biología' })), { day: 5, hour: 3, subject: 'Historia' }
  ];

  readonly preguntas = [
    { p: '¿Necesito crear una cuenta para probarlo?', r: 'No. La demo abre directo con grupos, materias y docentes de ejemplo. Puedes agregar, mover y borrar lo que quieras.' },
    { p: '¿Crehor hace el horario por mí?', r: 'No lo genera solo. Tú decides dónde va cada clase y el tablero se encarga de revisar que el docente esté libre y de contar las horas.' },
    { p: '¿Qué pasa con lo que cambio en la demo?', r: 'Se guarda únicamente en tu navegador. Nadie más lo ve y no llega a ningún servidor.' },
    { p: '¿Qué días y horas cubre?', r: 'De lunes a viernes, con bloques de una hora desde las 7:00 hasta las 17:00.' },
    { p: '¿Se puede usar en el celular?', r: 'Sí. En pantallas chicas el tablero muestra un día a la vez, con el texto a tamaño completo.' }
  ];

  constructor(private userService: UserService) {}

  probar(): void { this.userService.entrarDemo(); }

  esChoque(fila: number, col: number): boolean { return fila === 1 && col === 1; }
}
