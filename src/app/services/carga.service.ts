import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { delay } from 'rxjs/operators';
import { OfflineStateService } from './offline-state.service';

/**
 * En modo local los datos llegan al instante y la carga nunca se vería.
 * La primera vez que se abre cada sección se le da un momento para presentar su estructura;
 * después abre de inmediato. Con servidor no se agrega ninguna espera.
 */
@Injectable({ providedIn: 'root' })
export class CargaService {
  private abiertas = new Set<string>();

  constructor(private estado: OfflineStateService) {}

  primera<T>(seccion: string, datos: Observable<T>): Observable<T> {
    if (!this.estado.currentStatus || this.abiertas.has(seccion)) return datos;
    this.abiertas.add(seccion);
    return datos.pipe(delay(480));
  }
}
