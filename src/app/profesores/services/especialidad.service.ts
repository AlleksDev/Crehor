import { Injectable } from '@angular/core';
import { Iespecialidad } from '../interfaces/iespecialidad';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { OfflineDbService } from '../../services/offline-db.service';
import { OfflineStateService } from '../../services/offline-state.service';

@Injectable({
  providedIn: 'root'
})
export class EspecialidadService {
  url: string = 'http://localhost:3000/specialisms/'

  constructor(
    private _http: HttpClient,
    private offlineDb: OfflineDbService,
    private offlineState: OfflineStateService
  ) { }

  private createAuthorizationHeader(): HttpHeaders {
    const token = localStorage.getItem('jwtToken');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  getAll(): Observable<Iespecialidad[]> {
    if (this.offlineState.currentStatus) {
      return of(this.offlineDb.getSpecialisms());
    }

    const headers = this.createAuthorizationHeader()
    return this._http.get<Iespecialidad[]>(this.url, {headers}).pipe(
      catchError(error => {
        console.warn('EspecialidadService API down, falling back to LocalStorage', error);
        this.offlineState.setOffline(true);
        return of(this.offlineDb.getSpecialisms());
      })
    );
  }
}
