import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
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
        throw err;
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
        throw err;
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

  logout(): void {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('teacherId');
    localStorage.removeItem('username');
    this.router.navigate(['/login']);
  }
}
