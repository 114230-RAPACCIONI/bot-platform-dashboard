import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Subscription, SubscriptionPlan, ChangePlanRequest, SubscribeRequest } from '../models/subscription.model';

@Injectable({
  providedIn: 'root'
})
export class SubscriptionService {
  constructor(private apiService: ApiService) {}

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
