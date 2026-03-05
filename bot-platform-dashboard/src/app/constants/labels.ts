import { BotType } from '../models/bot.model';
import { SubscriptionPlan, SubscriptionStatus } from '../models/subscription.model';

/** Etiquetas en español para tipos de bot (landing, dashboard, formularios). */
export const LABELS_BOT_TYPE: Record<string, string> = {
  [BotType.SALES]: 'Ventas',
  [BotType.CUSTOMER_SERVICE]: 'Atención al cliente',
  [BotType.COLLECTIONS]: 'Cobranzas',
  [BotType.APPOINTMENTS]: 'Turnos',
  [BotType.TECH_SUPPORT]: 'Soporte técnico',
  [BotType.GENERAL]: 'General',
};

/** Etiquetas en español para planes de suscripción. */
export const LABELS_PLAN: Record<string, string> = {
  [SubscriptionPlan.FREE]: 'Gratis',
  [SubscriptionPlan.STARTER]: 'Inicial',
  [SubscriptionPlan.PROFESSIONAL]: 'Profesional',
  [SubscriptionPlan.ENTERPRISE]: 'Empresa',
};

/** Etiquetas en español para estado de suscripción. */
export const LABELS_SUBSCRIPTION_STATUS: Record<string, string> = {
  [SubscriptionStatus.TRIAL]: 'Prueba',
  [SubscriptionStatus.ACTIVE]: 'Activa',
  [SubscriptionStatus.CANCELLED]: 'Cancelada',
  [SubscriptionStatus.EXPIRED]: 'Vencida',
};

/** Etiquetas para estado de entrega de webhook. */
export const LABELS_DELIVERY_STATUS: Record<string, string> = {
  SENT: 'Enviado',
  FAILED: 'Fallido',
  PENDING: 'Pendiente',
};

/** Etiquetas para estado de versión de bot. */
export const LABELS_VERSION_STATUS: Record<string, string> = {
  PENDING: 'Pendiente',
  PUBLISHED: 'Publicada',
  FAILED: 'Fallida',
};

/** Etiquetas para tipos de evento de webhook (UI orientada a usuario no técnico). */
export const LABELS_WEBHOOK_EVENT: Record<string, string> = {
  message_processed: 'Mensaje respondido',
  conversation_closed: 'Conversación cerrada',
  limit_reached: 'Límite de mensajes alcanzado',
  plan_upgraded: 'Plan actualizado',
  bot_published: 'Bot publicado',
  bot_version_rollback: 'Versión de bot revertida',
  payment_failed: 'Pago fallido',
};

export function getBotTypeLabel(value: string): string {
  return LABELS_BOT_TYPE[value] ?? value;
}

export function getPlanLabel(value: string): string {
  return LABELS_PLAN[value] ?? value;
}

export function getSubscriptionStatusLabel(value: string): string {
  return LABELS_SUBSCRIPTION_STATUS[value] ?? value;
}

export function getDeliveryStatusLabel(value: string): string {
  return LABELS_DELIVERY_STATUS[value] ?? value;
}

export function getVersionStatusLabel(value: string): string {
  return LABELS_VERSION_STATUS[value] ?? value;
}

export function getWebhookEventLabel(value: string): string {
  return LABELS_WEBHOOK_EVENT[value] ?? value;
}
