import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { environment } from '../constants/environment';
import { AuditPage } from '../models/audit.model';

@Injectable({ providedIn: 'root' })
export class AuditService {
  constructor(private apiService: ApiService) {}

  getEvents(params: {
    fromDate?: string;
    toDate?: string;
    page?: number;
    size?: number;
  } = {}): Observable<AuditPage> {
    const q = new URLSearchParams();
    if (params.fromDate) q.set('fromDate', params.fromDate);
    if (params.toDate) q.set('toDate', params.toDate);
    if (params.page != null) q.set('page', String(params.page));
    if (params.size != null) q.set('size', String(params.size));
    const query = q.toString();
    return this.apiService.get<AuditPage>(`/api/audit${query ? '?' + query : ''}`);
  }

  /** Descarga export (CSV, PDF o xlsx). Retorna Blob para guardar archivo. */
  exportAudit(format: 'csv' | 'pdf' | 'xlsx', fromDate?: string, toDate?: string): Observable<Blob> {
    const q = new URLSearchParams({ format });
    if (fromDate) q.set('fromDate', fromDate);
    if (toDate) q.set('toDate', toDate);
    const baseUrl = environment.apiUrl;
    const url = `${baseUrl}/api/audit/export?${q.toString()}`;
    const token = localStorage.getItem('authToken');
    const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
    return new Observable(observer => {
      fetch(url, { headers })
        .then(res => {
          if (!res.ok) throw new Error(res.statusText);
          return res.blob();
        })
        .then(blob => {
          observer.next(blob);
          observer.complete();
        })
        .catch(err => observer.error(err));
    });
  }
}
