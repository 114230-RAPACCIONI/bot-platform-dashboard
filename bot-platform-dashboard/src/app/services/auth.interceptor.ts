import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpErrorResponse,
  HTTP_INTERCEPTORS
} from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { NotificationService } from './notification.service';
import { getMessageFromHttpError } from '../utils/error.utils';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private isRefreshing = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private notification: NotificationService
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const authToken = this.authService.getToken();

    let authReq = req;
    if (authToken && !this.isAuthEndpoint(req.url)) {
      authReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${authToken}`
        }
      });
    }

    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401 && !this.isAuthEndpoint(req.url)) {
          // Sin refresh token: logout inmediato
          if (!this.authService.getRefreshToken()) {
            this.authService.logout();
            this.router.navigate(['/login']);
            return throwError(() => error);
          }
          if (!this.isRefreshing) {
          this.isRefreshing = true;
          return this.authService.refreshToken().pipe(
            switchMap(response => {
              this.isRefreshing = false;
              const newToken = response.token;
              const refreshedReq = newToken
                ? authReq.clone({
                    setHeaders: { Authorization: `Bearer ${newToken}` }
                  })
                : authReq;
              return next.handle(refreshedReq);
            }),
            catchError(refreshError => {
              this.isRefreshing = false;
              // Si el refresh falla, limpiar sesión y redirigir a login
              this.authService.logout();
              this.router.navigate(['/login']);
              return throwError(() => refreshError);
            })
          );
          }
        }

        // 401 en endpoints de auth (login, register, refresh): logout y redirigir
        if (error.status === 401 && this.isAuthEndpoint(req.url)) {
          this.authService.logout();
          this.router.navigate(['/login']);
        }

        // 403, 429, 409, 5xx: mensaje claro según código del backend
        if (error.status === 403 || error.status === 429 || error.status === 409 || error.status >= 500) {
          const message = getMessageFromHttpError(error);
          if (error.status >= 500) {
            this.notification.error(message);
          } else {
            this.notification.warning(message);
          }
        }

        return throwError(() => error);
      })
    );
  }

  private isAuthEndpoint(url: string): boolean {
    return url.includes('auth/login')
      || url.includes('auth/register')
      || url.includes('auth/refresh');
  }
}

export const authInterceptorProvider = {
  provide: HTTP_INTERCEPTORS,
  useClass: AuthInterceptor,
  multi: true
};

