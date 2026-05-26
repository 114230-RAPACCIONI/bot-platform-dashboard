import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { getErrorMessage } from '../utils/error.utils';
import { RuntimeConfigService } from './runtime-config.service';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  constructor(private http: HttpClient, private runtimeConfig: RuntimeConfigService) {}

  /**
   * Construye la URL final: /api/internal/* no lleva versión; el resto usa el prefijo versionado.
   * La baseUrl se resuelve dinamicamente desde RuntimeConfigService (config.json).
   */
  private buildUrl(endpoint: string): string {
    const baseUrl = this.runtimeConfig.apiBaseUrl;
    const versionPrefix = this.runtimeConfig.apiVersionPrefix;
    if (endpoint.startsWith('/api/internal/')) {
      return `${baseUrl}${endpoint}`;
    }
    if (endpoint.startsWith('/api/')) {
      return `${baseUrl}${versionPrefix}${endpoint.substring(4)}`;
    }
    return `${baseUrl}${endpoint}`;
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('authToken');
    let headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    
    return headers;
  }

  private handleError(error: HttpErrorResponse) {
    const errorMessage = getErrorMessage(error, 'Error desconocido');
    return throwError(() => new Error(errorMessage));
  }

  get<T>(endpoint: string): Observable<T> {
    return this.http.get<T>(this.buildUrl(endpoint), {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError)
    );
  }

  /** GET que devuelve Blob (ej. PDF). */
  getBlob(endpoint: string): Observable<Blob> {
    const token = localStorage.getItem('authToken');
    let headers = new HttpHeaders();
    if (token) headers = headers.set('Authorization', `Bearer ${token}`);
    return this.http.get(this.buildUrl(endpoint), {
      headers,
      responseType: 'blob'
    }).pipe(
      catchError(this.handleError)
    );
  }

  post<T>(endpoint: string, body: any): Observable<T> {
    return this.http.post<T>(this.buildUrl(endpoint), body, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError)
    );
  }

  put<T>(endpoint: string, body: any): Observable<T> {
    return this.http.put<T>(this.buildUrl(endpoint), body, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError)
    );
  }

  patch<T>(endpoint: string, body: any): Observable<T> {
    return this.http.patch<T>(this.buildUrl(endpoint), body, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError)
    );
  }

  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(this.buildUrl(endpoint), {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * POST con parámetros de query (ej: crear preferencia de pago).
   */
  postWithParams<T>(endpoint: string, params: Record<string, string>, body: any = {}): Observable<T> {
    const queryString = Object.entries(params)
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
      .join('&');
    const url = queryString ? `${this.buildUrl(endpoint)}?${queryString}` : this.buildUrl(endpoint);
    return this.http.post<T>(url, body, {
      headers: this.getHeaders()
    }).pipe(
      catchError(this.handleError)
    );
  }
}
