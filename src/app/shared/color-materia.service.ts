import { Injectable } from '@angular/core';

/**
 * Un color fijo por materia en toda la app (tablero, gráficas, miniaturas, catálogo).
 * El color sale del id de la materia, así que no cambia al filtrar, borrar otras o recargar.
 * Son 8 tonos; de la novena en adelante se repite el tono con trama diagonal.
 * El nombre siempre acompaña al color, así que nunca es la única pista.
 */
@Injectable({ providedIn: 'root' })
export class ColorMateriaService {
  private turnos = new Map<string, number>();

  registrar(materias: { id: number; name: string }[] | null | undefined): void {
    // Los catálogos empiezan en 1 (servidor) o en 101 (modo local): ambos arrancan en el primer tono
    (materias || []).forEach(m => this.turnos.set(m.name, ((m.id - 1) % 100) % 16));
  }

  /** Clase CSS que define --ficha y --ficha-tinta */
  clase(nombre: string): string {
    const t = this.turno(nombre);
    return `c${t % 8}` + (t % 16 >= 8 ? ' c-trama' : '');
  }

  private turno(nombre: string): number {
    let t = this.turnos.get(nombre);
    if (t === undefined) {
      t = this.turnos.size;
      this.turnos.set(nombre, t);
    }
    return t;
  }
}
