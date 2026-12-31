import { Injectable } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Router } from '@angular/router';
import { EMPTY, Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { API_URL } from './api';
import { ToastService } from './toast.service';

/** Si la API responde 401, la sesión terminó: limpia los datos y lleva al acceso, con un solo aviso. */
@Injectable()
export class SesionInterceptor implements HttpInterceptor {
  constructor(private router: Router, private avisos: ToastService) {}

  intercept(peticion: HttpRequest<unknown>, siguiente: HttpHandler): Observable<HttpEvent<unknown>> {
    return siguiente.handle(peticion).pipe(
      catchError((error: HttpErrorResponse) => {
        const propia = peticion.url.startsWith(API_URL) && !peticion.url.endsWith('/login');
        if (error.status === 401 && propia && !this.router.url.startsWith('/login')) {
          if (localStorage.getItem('jwtToken')) this.avisos.showWarning('Tu sesión terminó. Inicia sesión de nuevo.');
          ['jwtToken', 'userId', 'teacherId', 'username'].forEach(k => localStorage.removeItem(k));
          this.router.navigate(['/login']);
          return EMPTY; // la pantalla que lo pidió ya no está: que no muestre otro error
        }
        return throwError(() => error);
      })
    );
  }
}
