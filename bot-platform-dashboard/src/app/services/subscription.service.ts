import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import {
  Subscription,
  SubscriptionPlan,
  ChangePlanRequest,
  SubscribeRequest,
  PaymentPreferenceResponse
} from '../models/subscription.model';

@Injectable({
  providedIn: 'root'
})
export class SubscriptionService {
  constructor(private apiService: ApiService) {}

  /**
   * Crea una preferencia de pago en Mercado Pago para suscribirse a un plan.
   * Retorna la URL a la que redirigir al usuario para completar el pago.
   */
  createPaymentPreference(
    plan: SubscriptionPlan,
    backUrl: string
  ): Observable<PaymentPreferenceResponse> {
    return this.apiService.postWithParams<PaymentPreferenceResponse>(
      '/api/payments/create-preference',
      { plan, backUrl }
    );
  }

  getAvailablePlans(): Observable<SubscriptionPlan[]> {
    return this.apiService.get<SubscriptionPlan[]>('/api/subscriptions/plans');
  }

  getCurrentSubscription(): Observable<Subscription> {
    return this.apiService.get<Subscription>('/api/subscriptions/current');
  }

  subscribe(data: SubscribeRequest): Observable<Subscription> {
    return this.apiService.post<Subscription>('/api/subscriptions/subscribe', data);
  }

  changePlan(data: ChangePlanRequest): Observable<Subscription> {
    return this.apiService.post<Subscription>('/api/subscriptions/upgrade', data);
  }

  cancelSubscription(): Observable<Subscription> {
    return this.apiService.post<Subscription>('/api/subscriptions/cancel', {});
  }
}
