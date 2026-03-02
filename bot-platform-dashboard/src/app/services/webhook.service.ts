import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import {
  WebhookEndpoint,
  CreateWebhookRequest,
  WebhookDelivery
} from '../models/webhook.model';

@Injectable({ providedIn: 'root' })
export class WebhookService {
  constructor(private apiService: ApiService) {}

  list(): Observable<WebhookEndpoint[]> {
    return this.apiService.get<WebhookEndpoint[]>('/api/webhooks');
  }

  create(request: CreateWebhookRequest): Observable<WebhookEndpoint> {
    return this.apiService.post<WebhookEndpoint>('/api/webhooks', request);
  }

  getById(id: number): Observable<WebhookEndpoint> {
    return this.apiService.get<WebhookEndpoint>(`/api/webhooks/${id}`);
  }

  delete(id: number): Observable<void> {
    return this.apiService.delete<void>(`/api/webhooks/${id}`);
  }

  getDeliveries(id: number, limit = 20): Observable<WebhookDelivery[]> {
    return this.apiService.get<WebhookDelivery[]>(`/api/webhooks/${id}/deliveries?limit=${limit}`);
  }

  retryDelivery(deliveryId: number): Observable<{ status: string }> {
    return this.apiService.post<{ status: string }>(`/api/webhooks/deliveries/${deliveryId}/retry`, {});
  }
}
