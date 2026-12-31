import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Igrupo } from '../interfaces/igrupo';
import { API_URL, respaldo } from '../../services/api';
import { OfflineDbService } from '../../services/offline-db.service';
import { OfflineStateService } from '../../services/offline-state.service';

@Injectable({
  providedIn: 'root'
})
export class GruposService {

  url: string = `${API_URL}/groups/`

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

  getAll(): Observable<any> {
    if (this.offlineState.currentStatus) {
      return of(this.offlineDb.getGroups());
    }

    const headers = this.createAuthorizationHeader()
    return this._http.get(this.url, { headers }).pipe(
      catchError(error => respaldo(error, this.offlineState, () => this.offlineDb.getGroups()))
    );
  }

  add(grupo: Igrupo): Observable<any> {
    if (this.offlineState.currentStatus) {
      const newGroup = this.offlineDb.addGroup(grupo);
      return of(newGroup);
    }

    const headers = this.createAuthorizationHeader()
    return this._http.post(this.url, grupo, { headers }).pipe(
      catchError(error => respaldo(error, this.offlineState, () => this.offlineDb.addGroup(grupo)))
    );
  }

  edit(id: number, grupo: Igrupo): Observable<any> {
    if (this.offlineState.currentStatus) {
      const updated = this.offlineDb.editGroup(id, grupo);
      return of(updated);
    }

    const headers = this.createAuthorizationHeader();
    return this._http.put(`${this.url}${id}`, grupo, { headers }).pipe(
      catchError(error => respaldo(error, this.offlineState, () => this.offlineDb.editGroup(id, grupo)))
    );
  }

  delete(id: number): Observable<any> {
    if (this.offlineState.currentStatus) {
      this.offlineDb.deleteGroup(id);
      return of({ message: 'Deleted' });
    }

    const headers = this.createAuthorizationHeader();
    return this._http.delete(`${this.url}${id}`, { headers }).pipe(
      catchError(error => respaldo(error, this.offlineState, () => {
        this.offlineDb.deleteGroup(id);
        return { message: 'Deleted' };
      }))
    );
  }
}
