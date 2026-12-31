import { Injectable } from '@angular/core';
import { Imateria } from './interfaces/imateria';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { ColorMateriaService } from '../shared/color-materia.service';
import { API_URL, respaldo } from '../services/api';
import { OfflineDbService } from '../services/offline-db.service';
import { OfflineStateService } from '../services/offline-state.service';

@Injectable({
  providedIn: 'root'
})
export class MateriaService {
  url: string = `${API_URL}/subjects/`

  constructor(
    private _http: HttpClient,
    private offlineDb: OfflineDbService,
    private offlineState: OfflineStateService,
    private colores: ColorMateriaService
  ) { }

  private createAuthorizationHeader(): HttpHeaders {
    const token = localStorage.getItem('jwtToken');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  getAll(): Observable<any> {
    return this.consultar().pipe(tap(m => this.colores.registrar(m)));
  }

  private consultar(): Observable<any> {
    if (this.offlineState.currentStatus) {
      return of(this.offlineDb.getSubjects());
    }

    const headers = this.createAuthorizationHeader()
    return this._http.get(this.url, { headers }).pipe(
      catchError(error => respaldo(error, this.offlineState, () => this.offlineDb.getSubjects()))
    );
  }

  add(materia: Imateria): Observable<any> {
    if (this.offlineState.currentStatus) {
      const newSubject = this.offlineDb.addSubject(materia);
      return of(newSubject);
    }

    const headers = this.createAuthorizationHeader()
    return this._http.post(this.url, materia, { headers }).pipe(
      catchError(error => respaldo(error, this.offlineState, () => this.offlineDb.addSubject(materia)))
    );
  }

  edit(index: number, materia: Imateria): Observable<any> {
    if (this.offlineState.currentStatus) {
      const updated = this.offlineDb.editSubject(index, materia);
      return of(updated);
    }

    const headers = this.createAuthorizationHeader()
    return this._http.put(`${this.url}${index}`, materia, { headers }).pipe(
      catchError(error => respaldo(error, this.offlineState, () => this.offlineDb.editSubject(index, materia)))
    );
  }

  delete(index: number): Observable<any>{
    if (this.offlineState.currentStatus) {
      this.offlineDb.deleteSubject(index);
      return of({ success: true });
    }

    const headers = this.createAuthorizationHeader()
    return this._http.delete(`${this.url}${index}`, { headers }).pipe(
      catchError(error => respaldo(error, this.offlineState, () => {
        this.offlineDb.deleteSubject(index);
        return { success: true };
      }))
    );
  }
}
