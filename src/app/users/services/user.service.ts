import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Iuser } from '../interface/iuser';
import { Router } from '@angular/router';
import { OfflineDbService } from '../../services/offline-db.service';
import { OfflineStateService } from '../../services/offline-state.service';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  url: string = 'http://localhost:3000';

  constructor(
    private http: HttpClient,
    private router: Router,
    private offlineDb: OfflineDbService,
    private offlineState: OfflineStateService
  ) {}

  private createAuthorizationHeader(): HttpHeaders {
    const token = localStorage.getItem('jwtToken');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  login(user: Iuser): Observable<any> {
    if (this.offlineState.currentStatus) {
      try {
        const response = this.offlineDb.login(user.name, user.password);
        return of(response);
      } catch (err: any) {
        return throwError(() => err);
      }
    }

    return this.http.post(`${this.url}/login`, {
      username: user.name,
      password: user.password,
    }).pipe(
      catchError(error => {
        console.warn('UserService API down on login, attempting LocalStorage verification', error);
        this.offlineState.setOffline(true);
        // Intentar loguear localmente
        const response = this.offlineDb.login(user.name, user.password);
        return of(response);
      })
    );
  }

  register(user: Iuser): Observable<any> {
    if (this.offlineState.currentStatus) {
      try {
        const response = this.offlineDb.register(user.name, user.password);
        return of(response);
      } catch (err: any) {
        return throwError(() => err);
      }
    }

    return this.http.post(`${this.url}/users`, {
      username: user.name,
      password: user.password,
    }).pipe(
      catchError(error => {
        console.warn('UserService API down on register, falling back to LocalStorage', error);
        this.offlineState.setOffline(true);
        const response = this.offlineDb.register(user.name, user.password);
        return of(response);
      })
    );
  }

  /** Entra como coordinación con datos de ejemplo, sin cuenta ni servidor. */
  entrarDemo(): void {
    this.offlineState.setOffline(true);
    localStorage.setItem('crehor_demo', 'true');
    localStorage.setItem('userId', '1');
    localStorage.setItem('teacherId', '16');
    localStorage.setItem('username', 'Demo');
    this.router.navigate(['/panel']);
  }

  /** Al volver al acceso real se intenta de nuevo con el servidor. */
  salirDemo(): void {
    localStorage.removeItem('crehor_demo');
    this.offlineState.setOffline(false);
  }

  get esDemo(): boolean {
    return localStorage.getItem('crehor_demo') === 'true';
  }

  logout(): void {
    const destino = this.esDemo ? '/' : '/login';
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('teacherId');
    localStorage.removeItem('username');
    this.salirDemo();
    this.router.navigate([destino]);
  }
}
