export interface AnalyticsUsage {
  userId: number;
  totalMessagesThisMonth: number;
  messageLimit: number;      // -1 para ilimitado
  usagePercentage: number;   // -1 si ilimitado
  activeBots: number;
}

export interface BotAnalytics {
  botId: string;
  name: string;
  type: string;
  active: boolean;
  messagesThisMonth: number;
  avgLatencyMs?: number | null;
  topIntents?: string[] | null;
}

export interface ConversationSummary {
  sessionId: string;
  botId: string;
  userId: string;
  messageCount: number;
  lastActivity: string;
}

export interface ConversationMessage {
  id: number;
  content: string;
  role: string;
  sender: string | null;
  timestamp: string;
}

