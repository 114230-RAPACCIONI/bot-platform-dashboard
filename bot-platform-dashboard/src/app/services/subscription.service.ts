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
import { Invoice } from '../models/invoice.model';

@Injectable({
  providedIn: 'root'
})
export class SubscriptionService {
  constructor(private apiService: ApiService) {}

  /**
   * Notifica al backend que el usuario retornó del checkout (para procesamiento inmediato).
   * Soporta suscripciones (preapproval_id) y pagos únicos (payment_id).
   */
  notifyPaymentReturn(status: string, params?: { preapproval_id?: string; payment_id?: string; preference_id?: string }): Observable<unknown> {
    const queryParams: Record<string, string> = { status };
    if (params?.preapproval_id) queryParams['preapproval_id'] = params.preapproval_id;
    if (params?.payment_id) queryParams['payment_id'] = params.payment_id;
    if (params?.preference_id) queryParams['preference_id'] = params.preference_id;
    const qs = Object.entries(queryParams).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
    return this.apiService.get<unknown>(`/api/payments/callback?${qs}`);
  }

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
      { plan: String(plan), backUrl }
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

  /** Uso detallado: mensajes, bots, límites, porcentaje y desglose (Fase 9). */
  getUsage(): Observable<{
    currentCount: number;
    messageLimit: number;
    botCount: number;
    botLimit: number;
    usagePercentage: number;
    plan: string;
    byBot?: Array<{ botId: string; messages: number }>;
    byApiKey?: Array<{ keyId: string; calls: number }>;
  }> {
    return this.apiService.get('/api/subscriptions/usage');
  }

  getInvoices(): Observable<Invoice[]> {
    return this.apiService.get<Invoice[]>('/api/subscriptions/invoices');
  }

  getInvoice(id: number): Observable<Invoice> {
    return this.apiService.get<Invoice>(`/api/subscriptions/invoices/${id}`);
  }

  /** Descarga el PDF de una factura (blob). */
  getInvoicePdf(id: number): Observable<Blob> {
    return this.apiService.getBlob(`/api/subscriptions/invoices/${id}/pdf`);
  }
}
