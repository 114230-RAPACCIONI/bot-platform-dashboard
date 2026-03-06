import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface AdminOverview {
  users?: number;
  organizations?: number;
  subscriptions?: number;
  bots?: number;
  message?: string;
}

export interface AdminPage<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface AdminUserSummary {
  id: number;
  email: string;
  name: string;
  status: string;
  superAdmin: boolean;
  createdAt?: string;
  lastLoginAt?: string;
}

export interface AdminUserDetail extends AdminUserSummary {
  company?: string;
  phone?: string;
  emailVerified?: boolean;
  updatedAt?: string;
}

export interface AdminOrganizationSummary {
  id: number;
  name: string;
  slug: string;
  ownerId: number;
  createdAt?: string;
}

export interface AdminSubscriptionSummary {
  id: number;
  userId: number;
  organizationId?: number;
  plan: string;
  status: string;
  startDate?: string;
  endDate?: string;
  nextBillingDate?: string;
  createdAt?: string;
}

export interface AdminBotSummary {
  id: string;
  name: string;
  type: string;
  active: boolean;
  userId?: number;
  organizationId?: number;
  publishedVersionId?: number;
}

export interface PaymentStatusResponse {
  configured: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private base = '/api/admin';

  constructor(private api: ApiService) {}

  getOverview(): Observable<AdminOverview> {
    return this.api.get<AdminOverview>(`${this.base}/overview`);
  }

  getHealth(): Observable<{ status: string; service: string }> {
    return this.api.get<{ status: string; service: string }>(`${this.base}/health`);
  }

  listUsers(page = 0, size = 20, email?: string, status?: string): Observable<AdminPage<AdminUserSummary>> {
    let url = `${this.base}/users?page=${page}&size=${size}`;
    if (email) url += `&email=${encodeURIComponent(email)}`;
    if (status) url += `&status=${encodeURIComponent(status)}`;
    return this.api.get<AdminPage<AdminUserSummary>>(url);
  }

  getUserDetail(userId: number): Observable<AdminUserDetail> {
    return this.api.get<AdminUserDetail>(`${this.base}/users/${userId}`);
  }

  setUserStatus(userId: number, status: string): Observable<{ status: string }> {
    return this.api.patch<{ status: string }>(`${this.base}/users/${userId}/status`, { status });
  }

  verifyUserEmail(userId: number): Observable<{ status: string }> {
    return this.api.post<{ status: string }>(`${this.base}/users/${userId}/verify-email`, {});
  }

  resetUserPassword(userId: number, newPassword: string): Observable<{ status: string }> {
    return this.api.post<{ status: string }>(`${this.base}/users/${userId}/reset-password`, { newPassword });
  }

  listOrganizations(page = 0, size = 20): Observable<AdminPage<AdminOrganizationSummary>> {
    return this.api.get<AdminPage<AdminOrganizationSummary>>(`${this.base}/organizations?page=${page}&size=${size}`);
  }

  getOrganizationDetail(orgId: number): Observable<AdminOrganizationSummary> {
    return this.api.get<AdminOrganizationSummary>(`${this.base}/organizations/${orgId}`);
  }

  listSubscriptions(page = 0, size = 20, userId?: number, status?: string, plan?: string): Observable<AdminPage<AdminSubscriptionSummary>> {
    let url = `${this.base}/subscriptions?page=${page}&size=${size}`;
    if (userId != null) url += `&userId=${userId}`;
    if (status) url += `&status=${encodeURIComponent(status)}`;
    if (plan) url += `&plan=${encodeURIComponent(plan)}`;
    return this.api.get<AdminPage<AdminSubscriptionSummary>>(url);
  }

  getSubscriptionDetail(subId: number): Observable<AdminSubscriptionSummary> {
    return this.api.get<AdminSubscriptionSummary>(`${this.base}/subscriptions/${subId}`);
  }

  changeSubscriptionPlan(subscriptionId: number, plan: string): Observable<{ status: string }> {
    return this.api.patch<{ status: string }>(`${this.base}/subscriptions/${subscriptionId}/plan`, { plan });
  }

  triggerSubscriptionActivation(userId: number, plan: string, externalPaymentId?: string): Observable<{ status: string }> {
    const body: { userId: number; plan: string; externalPaymentId?: string } = { userId, plan };
    if (externalPaymentId) body.externalPaymentId = externalPaymentId;
    return this.api.post<{ status: string }>(`${this.base}/subscriptions/trigger-activation`, body);
  }

  listBots(page = 0, size = 20, userId?: number, organizationId?: number, active?: boolean): Observable<AdminPage<AdminBotSummary>> {
    let url = `${this.base}/bots?page=${page}&size=${size}`;
    if (userId != null) url += `&userId=${userId}`;
    if (organizationId != null) url += `&organizationId=${organizationId}`;
    if (active !== undefined) url += `&active=${active}`;
    return this.api.get<AdminPage<AdminBotSummary>>(url);
  }

  getBotDetail(botId: string): Observable<AdminBotSummary & { description?: string }> {
    return this.api.get<AdminBotSummary & { description?: string }>(`${this.base}/bots/${encodeURIComponent(botId)}`);
  }

  setBotActive(botId: string, active: boolean): Observable<{ status: string }> {
    return this.api.patch<{ status: string }>(`${this.base}/bots/${encodeURIComponent(botId)}/active`, { active });
  }

  getPaymentStatus(): Observable<PaymentStatusResponse> {
    return this.api.get<PaymentStatusResponse>(`${this.base}/payments/status`);
  }
}
