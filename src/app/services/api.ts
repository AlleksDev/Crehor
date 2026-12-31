import { HttpErrorResponse } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { OfflineStateService } from './offline-state.service';

/** Dirección de la API. Cámbiala aquí al publicar. */
export const API_URL = 'http://localhost:3000';

/** Solo es "sin servidor" si no hubo respuesta o contestó un intermediario caído */
const sinServidor = (e: unknown) => e instanceof HttpErrorResponse && [0, 502, 503, 504].includes(e.status);

/**
 * Si el servidor no responde, sigue en modo local. Si respondió con un error
 * (dato inválido, choque, sin permiso) lo deja pasar para que la pantalla lo explique.
 */
export function respaldo<T>(error: unknown, estado: OfflineStateService, local: () => T): Observable<T> {
  if (!sinServidor(error)) return throwError(() => error);
  estado.setOffline(true);
  try {
    return of(local());
  } catch (e) {
    return throwError(() => e);
  }
}

/** El texto que mandó la API, o uno propio si el error no trae explicación */
export function mensajeDeError(error: unknown, porDefecto: string): string {
  const texto = error instanceof HttpErrorResponse && error.status < 500 ? error.error?.error : null;
  return typeof texto === 'string' ? texto : porDefecto;
}
