export enum SubscriptionPlan {
  FREE = 'FREE',
  STARTER = 'STARTER',
  PROFESSIONAL = 'PROFESSIONAL',
  ENTERPRISE = 'ENTERPRISE'
}

export enum SubscriptionStatus {
  TRIAL = 'TRIAL',
  ACTIVE = 'ACTIVE',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED'
}

export interface Subscription {
  id: number;
  userId: number;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  startDate: string;
  endDate?: string;
  nextBillingDate?: string;
  cancelledAt?: string;
}

export interface ChangePlanRequest {
  plan: SubscriptionPlan;
}

export interface SubscribeRequest {
  plan: SubscriptionPlan;
}

/** Respuesta al crear una preferencia de pago (Mercado Pago). */
export interface PaymentPreferenceResponse {
  preference_url: string;
  plan: string;
  amount: string;
  currency: string;
}
