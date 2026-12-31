import { IHorarioShow } from './../interfaces/i-horario-show';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Horario } from '../interfaces/horario';
import { API_URL, respaldo } from '../../services/api';
import { OfflineDbService } from '../../services/offline-db.service';
import { OfflineStateService } from '../../services/offline-state.service';

@Injectable({
  providedIn: 'root'
})
export class HorarioService {
  url: string = API_URL

  constructor(
    private http: HttpClient,
    private offlineDb: OfflineDbService,
    private offlineState: OfflineStateService
  ) { }

  private createAuthorizationHeader(): HttpHeaders {
    const token = localStorage.getItem('jwtToken');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  addHorario(id: string, horario: Horario[]): Observable<any>{
    if (this.offlineState.currentStatus) {
      this.offlineDb.saveSchedule(id, horario);
      return of({ success: true });
    }

    const headers = this.createAuthorizationHeader()
    return this.http.post(`${this.url}/schedules/${id}`, horario, { headers }).pipe(
      catchError(error => respaldo(error, this.offlineState, () => {
        this.offlineDb.saveSchedule(id, horario);
        return { success: true };
      }))
    );
  }

  getHorario(id: string): Observable<IHorarioShow[]>{
    if (this.offlineState.currentStatus) {
      return of(this.offlineDb.getSchedules(id));
    }

    const headers = this.createAuthorizationHeader()
    return this.http.get<IHorarioShow[]>(`${this.url}/schedules/${id}`, { headers }).pipe(
      catchError(error => respaldo(error, this.offlineState, () => this.offlineDb.getSchedules(id)))
    );
  }

  getHorarioByTeacher(id: string): Observable<IHorarioShow[]> {
    if (this.offlineState.currentStatus) {
      return of(this.offlineDb.getSchedulesByTeacher(id));
    }

    const headers = this.createAuthorizationHeader()
    return this.http.get<IHorarioShow[]>(`${this.url}/schedules/teacher/${id}`, { headers }).pipe(
      catchError(error => respaldo(error, this.offlineState, () => this.offlineDb.getSchedulesByTeacher(id)))
    );
  }
}
