import { Injectable } from '@angular/core';
import { Imateria } from './interfaces/imateria';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { ColorMateriaService } from '../shared/color-materia.service';
import { OfflineDbService } from '../services/offline-db.service';
import { OfflineStateService } from '../services/offline-state.service';

@Injectable({
  providedIn: 'root'
})
export class MateriaService {
  url: string = 'http://localhost:3000/subjects/'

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
      catchError(error => {
        console.warn('MateriaService API down, falling back to LocalStorage', error);
        this.offlineState.setOffline(true);
        return of(this.offlineDb.getSubjects());
      })
    );
  }

  add(materia: Imateria): Observable<any> {
    if (this.offlineState.currentStatus) {
      const newSubject = this.offlineDb.addSubject(materia);
      return of(newSubject);
    }

    const headers = this.createAuthorizationHeader()
    return this._http.post(this.url, materia, { headers }).pipe(
      catchError(error => {
        console.warn('MateriaService API down on add, falling back to LocalStorage', error);
        this.offlineState.setOffline(true);
        const newSubject = this.offlineDb.addSubject(materia);
        return of(newSubject);
      })
    );
  }

  edit(index: number, materia: Imateria): Observable<any> {
    if (this.offlineState.currentStatus) {
      const updated = this.offlineDb.editSubject(index, materia);
      return of(updated);
    }

    const headers = this.createAuthorizationHeader()
    return this._http.put(`${this.url}${index}`, materia, { headers }).pipe(
      catchError(error => {
        console.warn('MateriaService API down on edit, falling back to LocalStorage', error);
        this.offlineState.setOffline(true);
        const updated = this.offlineDb.editSubject(index, materia);
        return of(updated);
      })
    );
  }

  delete(index: number): Observable<any>{
    if (this.offlineState.currentStatus) {
      this.offlineDb.deleteSubject(index);
      return of({ success: true });
    }

    const headers = this.createAuthorizationHeader()
    return this._http.delete(`${this.url}${index}`, { headers }).pipe(
      catchError(error => {
        console.warn('MateriaService API down on delete, falling back to LocalStorage', error);
        this.offlineState.setOffline(true);
        this.offlineDb.deleteSubject(index);
        return of({ success: true });
      })
    );
  }
}
