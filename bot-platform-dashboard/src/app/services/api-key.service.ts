import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiKey, CreateApiKeyRequest, CreateApiKeyResponse } from '../models/api-key.model';

@Injectable({
  providedIn: 'root'
})
export class ApiKeyService {
  constructor(private apiService: ApiService) {}

  getMyApiKeys(): Observable<ApiKey[]> {
    return this.apiService.get<ApiKey[]>('/api/user/api-keys');
  }

  getApiKey(keyId: number): Observable<ApiKey> {
    return this.apiService.get<ApiKey>(`/api/user/api-keys/${keyId}`);
  }

  createApiKey(data: CreateApiKeyRequest): Observable<CreateApiKeyResponse> {
    return this.apiService.post<CreateApiKeyResponse>('/api/user/api-keys', data);
  }

  deleteApiKey(keyId: number): Observable<void> {
    return this.apiService.delete<void>(`/api/user/api-keys/${keyId}`);
  }

  regenerateApiKey(keyId: number): Observable<CreateApiKeyResponse> {
    return this.apiService.post<CreateApiKeyResponse>(`/api/user/api-keys/${keyId}/regenerate`, {});
  }

  setApiKeyActive(keyId: number, active: boolean): Observable<ApiKey> {
    return this.apiService.patch<ApiKey>(`/api/user/api-keys/${keyId}/active`, { active });
  }
}
