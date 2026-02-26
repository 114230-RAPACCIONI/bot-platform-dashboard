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

export function getBotTypeLabel(value: string): string {
  return LABELS_BOT_TYPE[value] ?? value;
}

export function getPlanLabel(value: string): string {
  return LABELS_PLAN[value] ?? value;
}

export function getSubscriptionStatusLabel(value: string): string {
  return LABELS_SUBSCRIPTION_STATUS[value] ?? value;
}
