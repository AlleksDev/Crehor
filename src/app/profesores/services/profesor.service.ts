import { Injectable } from '@angular/core';
import { Iprofesor } from '../interfaces/Iprofesor';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { OfflineDbService } from '../../services/offline-db.service';
import { OfflineStateService } from '../../services/offline-state.service';

@Injectable({
  providedIn: 'root'
})
export class ProfesorService {

  url: string = 'http://localhost:3000'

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
      return of(this.offlineDb.getTeachers());
    }

    const headers = this.createAuthorizationHeader()
    return this._http.get(`${this.url}/teachers/`, { headers }).pipe(
      catchError(error => {
        console.warn('ProfesorService API down, falling back to LocalStorage', error);
        this.offlineState.setOffline(true);
        return of(this.offlineDb.getTeachers());
      })
    );
  }

  add(profesor: Iprofesor, password: string): Observable<any> {
    if (this.offlineState.currentStatus) {
      const newProf = this.offlineDb.addTeacher(profesor, password);
      return of(newProf);
    }

    const headers = this.createAuthorizationHeader()
    return this._http.post(`${this.url}/register/`, 
                            {username: profesor.name, password: password, isTeacher: true, teacher: profesor}, 
                            { headers }).pipe(
      catchError(error => {
        console.warn('ProfesorService API down on add, falling back to LocalStorage', error);
        this.offlineState.setOffline(true);
        const newProf = this.offlineDb.addTeacher(profesor, password);
        return of(newProf);
      })
    );
  }

  edit(index: number, profesor: Iprofesor): Observable<any> {
    if (this.offlineState.currentStatus) {
      const updated = this.offlineDb.editTeacher(index, profesor);
      return of(updated);
    }

    const headers = this.createAuthorizationHeader()
    return this._http.put(`${this.url}/teachers/${index}`, {
      name: profesor.name,
      lastname: profesor.lastname,
      phone: profesor.phone,
      specialism: profesor.specialism,
      degree: profesor.degree
    }, { headers }).pipe(
      catchError(error => {
        console.warn('ProfesorService API down on edit, falling back to LocalStorage', error);
        this.offlineState.setOffline(true);
        const updated = this.offlineDb.editTeacher(index, profesor);
        return of(updated);
      })
    );
  }

  delete(index: number): Observable<any>{
    if (this.offlineState.currentStatus) {
      this.offlineDb.deleteTeacher(index);
      return of({ success: true });
    }

    const headers = this.createAuthorizationHeader()
    return this._http.delete(`${this.url}/teachers/${index}`, { headers }).pipe(
      catchError(error => {
        console.warn('ProfesorService API down on delete, falling back to LocalStorage', error);
        this.offlineState.setOffline(true);
        this.offlineDb.deleteTeacher(index);
        return of({ success: true });
      })
    );
  }
}
