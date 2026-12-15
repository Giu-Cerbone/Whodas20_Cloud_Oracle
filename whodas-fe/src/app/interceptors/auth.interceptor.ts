import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import {catchError} from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Unico header di autenticazione ammesso: Authorization in Basic, con il
    // token di accesso ricevuto dalla risposta di login.
    const credential = this.authService.getBasicCredential();
    const currentUser = this.authService.getCurrentUser();
    const headers: { [key: string]: string } = {};
    if (credential) {
      headers['Authorization'] = `Basic ${credential}`;
    }
    // Only send X-Username for UTENTE_AUTONOMO to scope data visibility
    if (currentUser?.username && currentUser?.userType === 'UTENTE_AUTONOMO') {
      headers['X-Username'] = currentUser.username;
    }
    if (Object.keys(headers).length > 0) {
      req = req.clone({ setHeaders: headers });
    }

    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          this.authService.logout();
          this.router.navigate(['/login']);
        }
        return throwError(() => error);
      })
    );
  }
}