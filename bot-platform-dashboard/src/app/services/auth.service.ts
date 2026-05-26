import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { tap, switchMap, catchError } from 'rxjs/operators';
import { ApiService } from './api.service';
import { RuntimeConfigService } from './runtime-config.service';
import { AuthResponse, RegisterRequest, LoginRequest } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(
    private http: HttpClient,
    private apiService: ApiService,
    private runtimeConfig: RuntimeConfigService
  ) {}

  /** URL base para endpoints de auth (resuelta en runtime via config.json). */
  private get authApiUrl(): string {
    return this.runtimeConfig.authApiBaseUrl;
  }

  private authHeaders(): HttpHeaders {
    const token = localStorage.getItem('authToken');
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  private handleAuthError(error: HttpErrorResponse) {
    const msg = error.error?.message || error.error?.error || error.message || 'Error en autenticación';
    return throwError(() => new Error(msg));
  }

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.authApiUrl}/api/v1/auth/register`, data, {
        headers: this.authHeaders()
      })
      .pipe(
        catchError(this.handleAuthError),
        tap(response => {
          if (response.token) localStorage.setItem('authToken', response.token);
          if (response.refreshToken) localStorage.setItem('refreshToken', response.refreshToken);
          if (response.superAdmin !== undefined) localStorage.setItem('superAdmin', response.superAdmin ? 'true' : 'false');
        }),
        switchMap(response => {
          if (response.verificationToken && response.userId && response.email && response.name) {
            return this.apiService
              .post<{ status: string }>('/api/internal/on-user-registered', {
                userId: response.userId,
                email: response.email,
                name: response.name,
                verificationToken: response.verificationToken
              })
              .pipe(
                switchMap(() => of(response)),
                catchError(err => {
                  return of(response);
                })
              );
          }
          return of(response);
        })
      );
  }

  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.authApiUrl}/api/v1/auth/login`, data, {
        headers: this.authHeaders()
      })
      .pipe(
        catchError(this.handleAuthError),
        tap(response => {
          if (response.token) localStorage.setItem('authToken', response.token);
          if (response.refreshToken) localStorage.setItem('refreshToken', response.refreshToken);
          if (response.superAdmin !== undefined) localStorage.setItem('superAdmin', response.superAdmin ? 'true' : 'false');
        })
      );
  }

  getCurrentUser(): Observable<AuthResponse> {
    return this.http
      .get<AuthResponse>(`${this.authApiUrl}/api/v1/auth/me`, {
        headers: this.authHeaders()
      })
      .pipe(
        catchError(this.handleAuthError),
        tap(response => {
          if (response?.superAdmin !== undefined) localStorage.setItem('superAdmin', response.superAdmin ? 'true' : 'false');
        })
      );
  }

  logout(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('superAdmin');
  }

  isSuperAdmin(): boolean {
    return localStorage.getItem('superAdmin') === 'true';
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('authToken');
  }

  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  }

  refreshToken(): Observable<AuthResponse> {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      return throwError(() => new Error('No hay refresh token disponible'));
    }
    return this.http
      .post<AuthResponse>(`${this.authApiUrl}/api/v1/auth/refresh`, { refreshToken }, {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      })
      .pipe(
        catchError(this.handleAuthError),
        tap(response => {
          if (response.token) localStorage.setItem('authToken', response.token);
          if (response.refreshToken) localStorage.setItem('refreshToken', response.refreshToken);
          if (response.superAdmin !== undefined) localStorage.setItem('superAdmin', response.superAdmin ? 'true' : 'false');
        })
      );
  }

  forgotPassword(email: string): Observable<{ message: string }> {
    return this.http
      .post<{ message: string }>(`${this.authApiUrl}/api/v1/auth/forgot-password`, { email }, {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      })
      .pipe(catchError(this.handleAuthError));
  }

  resetPassword(token: string, newPassword: string, confirmPassword: string): Observable<{ status: string; message: string }> {
    return this.http
      .post<{ status: string; message: string }>(`${this.authApiUrl}/api/v1/auth/reset-password`, {
        token,
        newPassword,
        confirmPassword
      }, {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      })
      .pipe(catchError(this.handleAuthError));
  }

  resendVerification(email: string): Observable<{ status: string; message: string }> {
    return this.http
      .post<{ status: string; message: string }>(
        `${this.authApiUrl}/api/v1/auth/resend-verification?email=${encodeURIComponent(email)}`,
        {},
        { headers: this.authHeaders() }
      )
      .pipe(catchError(this.handleAuthError));
  }

  changePassword(currentPassword: string, newPassword: string): Observable<{ status: string; message: string }> {
    return this.http
      .post<{ status: string; message: string }>(
        `${this.authApiUrl}/api/v1/auth/change-password`,
        { currentPassword, newPassword },
        { headers: this.authHeaders() }
      )
      .pipe(catchError(this.handleAuthError));
  }
}
