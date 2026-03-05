export type IntegrationType = 'ZAPIER';

export interface IntegrationConfig {
  id: number;
  userId: number;
  type: string;
  name: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  /** Config con URL/events enmascarada (sin secret). */
  configMasked: string;
}

export interface CreateIntegrationRequest {
  type: string;
  name?: string;
  /** JSON: { url, events[], secret? }. Ej: {"url":"https://hooks.zapier.com/...","events":["message_processed"],"secret":null} */
  config: string;
}

export interface UpdateIntegrationRequest {
  name?: string;
  config?: string;
  active?: boolean;
}
