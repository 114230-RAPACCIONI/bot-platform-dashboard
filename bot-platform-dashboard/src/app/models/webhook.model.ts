export type WebhookEventType = 'message_processed' | 'conversation_closed' | 'limit_reached';

export interface WebhookEndpoint {
  id: number;
  url: string;
  secret?: string;
  events: WebhookEventType[];
  active: boolean;
  createdAt: string;
}

export interface CreateWebhookRequest {
  url: string;
  secret?: string;
  events: WebhookEventType[];
}

export interface WebhookDelivery {
  id: number;
  endpointId: number;
  eventType: string;
  status: string;
  responseCode?: number;
  createdAt?: string;
  sentAt?: string;
  deliveredAt?: string;
  errorMessage?: string;
}
