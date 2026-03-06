import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { AnalyticsUsage, BotAnalytics, ConversationSummary, ConversationMessage } from '../models/analytics.model';

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  constructor(private apiService: ApiService) {}

  getCurrentUsage(): Observable<AnalyticsUsage> {
    return this.apiService.get<AnalyticsUsage>('/api/analytics/usage');
  }

  getBotAnalytics(botId: string): Observable<BotAnalytics> {
    return this.apiService.get<BotAnalytics>(`/api/analytics/bot/${botId}`);
  }

  getConversations(): Observable<ConversationSummary[]> {
    return this.apiService.get<ConversationSummary[]>('/api/analytics/conversations');
  }

  getConversationMessages(sessionId: string): Observable<ConversationMessage[]> {
    return this.apiService.get<ConversationMessage[]>(`/api/analytics/conversations/${encodeURIComponent(sessionId)}/messages`);
  }
}

