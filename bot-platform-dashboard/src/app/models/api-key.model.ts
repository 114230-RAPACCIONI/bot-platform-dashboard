export interface ApiKey {
  id: number;
  name: string;
  botId?: string;
  active: boolean;
  lastUsedAt?: string;
  createdAt: string;
  userId: number;
}

export interface CreateApiKeyRequest {
  name: string;
  botId?: string;
}

export interface CreateApiKeyResponse {
  apiKey: string;
  keyId: number;
  name: string;
}
