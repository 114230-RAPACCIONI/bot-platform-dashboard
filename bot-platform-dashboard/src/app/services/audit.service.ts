import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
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

  /** Descarga export (CSV, PDF o xlsx). Retorna Blob para guardar archivo. Usa ApiService para /api/v1/ y paso por interceptor. */
  exportAudit(format: 'csv' | 'pdf' | 'xlsx', fromDate?: string, toDate?: string): Observable<Blob> {
    const q = new URLSearchParams({ format });
    if (fromDate) q.set('fromDate', fromDate);
    if (toDate) q.set('toDate', toDate);
    const query = q.toString();
    return this.apiService.getBlob(`/api/audit/export${query ? '?' + query : ''}`);
  }
}
