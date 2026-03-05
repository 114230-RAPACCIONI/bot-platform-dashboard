import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import {
  IntegrationConfig,
  CreateIntegrationRequest,
  UpdateIntegrationRequest
} from '../models/integration.model';

@Injectable({ providedIn: 'root' })
export class IntegrationService {
  constructor(private apiService: ApiService) {}

  list(): Observable<IntegrationConfig[]> {
    return this.apiService.get<IntegrationConfig[]>('/api/webhooks/integrations');
  }

  getById(id: number): Observable<IntegrationConfig> {
    return this.apiService.get<IntegrationConfig>(`/api/webhooks/integrations/${id}`);
  }

  create(request: CreateIntegrationRequest): Observable<IntegrationConfig> {
    return this.apiService.post<IntegrationConfig>('/api/webhooks/integrations', request);
  }

  update(id: number, request: UpdateIntegrationRequest): Observable<IntegrationConfig> {
    return this.apiService.patch<IntegrationConfig>(`/api/webhooks/integrations/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.apiService.delete<void>(`/api/webhooks/integrations/${id}`);
  }
}
