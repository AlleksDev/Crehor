import { Injectable, signal } from '@angular/core';

export type Tema = 'light' | 'dark';
const CLAVE = 'crehor_tema';

/** Sigue al sistema hasta que la persona elige un modo; a partir de ahí recuerda su elección. */
@Injectable({ providedIn: 'root' })
export class TemaService {
  readonly tema = signal<Tema>(
    document.documentElement.dataset['theme'] === 'dark' ? 'dark' : 'light'
  );

  constructor() {
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
      if (!this.guardado()) this.aplicar(e.matches ? 'dark' : 'light');
    });
  }

  alternar(): void {
    const nuevo: Tema = this.tema() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(CLAVE, nuevo); } catch { /* almacenamiento bloqueado */ }
    this.aplicar(nuevo);
  }

  private aplicar(tema: Tema): void {
    document.documentElement.dataset['theme'] = tema;
    this.tema.set(tema);
  }

  private guardado(): string | null {
    try { return localStorage.getItem(CLAVE); } catch { return null; }
  }
}
