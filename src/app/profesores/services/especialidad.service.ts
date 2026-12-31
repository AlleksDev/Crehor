import { Injectable } from '@angular/core';
import { Iespecialidad } from '../interfaces/iespecialidad';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { API_URL, respaldo } from '../../services/api';
import { OfflineDbService } from '../../services/offline-db.service';
import { OfflineStateService } from '../../services/offline-state.service';

@Injectable({
  providedIn: 'root'
})
export class EspecialidadService {
  url: string = `${API_URL}/specialisms/`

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
      catchError(error => respaldo(error, this.offlineState, () => this.offlineDb.getSpecialisms()))
    );
  }
}
