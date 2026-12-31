import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OfflineStateService {
  private isOfflineSubject = new BehaviorSubject<boolean>(false);
  public isOffline$: Observable<boolean> = this.isOfflineSubject.asObservable();

  constructor() {
    // Al cargar la app, podemos marcar como offline por defecto,
    // y si las peticiones HTTP iniciales funcionan, cambiaremos a online.
    // Esto asegura resiliencia inmediata.
    const savedState = localStorage.getItem('crehor_offline_mode');
    if (savedState !== null) {
      this.isOfflineSubject.next(savedState === 'true');
    }
  }

  setOffline(offline: boolean): void {
    if (this.isOfflineSubject.value !== offline) {
      this.isOfflineSubject.next(offline);
      localStorage.setItem('crehor_offline_mode', offline.toString());
      console.log(`[CREHOR State] Cambiado a Modo ${offline ? 'Offline (Local)' : 'Online (API Connect)'}`);
    }
  }

  get currentStatus(): boolean {
    return this.isOfflineSubject.value;
  }
}
