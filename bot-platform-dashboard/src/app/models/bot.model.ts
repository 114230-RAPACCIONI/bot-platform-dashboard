export enum BotType {
  SALES = 'SALES',
  CUSTOMER_SERVICE = 'CUSTOMER_SERVICE',
  COLLECTIONS = 'COLLECTIONS',
  APPOINTMENTS = 'APPOINTMENTS',
  TECH_SUPPORT = 'TECH_SUPPORT',
  GENERAL = 'GENERAL'
}

export interface BotConfig {
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  model?: string;
  integrations?: string[];
  ragEnabled?: boolean;
  ragTopK?: number;
}

export interface Bot {
  id: string;
  name: string;
  type: BotType;
  description?: string;
  active: boolean;
  userId: number;
  config?: BotConfig;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateBotRequest {
  id: string;
  name: string;
  type: BotType;
  description?: string;
  active?: boolean;
  config?: BotConfig;
}

export interface UpdateBotRequest {
  name?: string;
  type?: BotType;
  description?: string;
  active?: boolean;
  config?: BotConfig;
}
