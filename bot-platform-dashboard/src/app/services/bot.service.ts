import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Bot, CreateBotRequest, UpdateBotRequest } from '../models/bot.model';

@Injectable({
  providedIn: 'root'
})
export class BotService {
  constructor(private apiService: ApiService) {}

  getMyBots(): Observable<Bot[]> {
    return this.apiService.get<Bot[]>('/api/user/bots');
  }

  getBot(botId: string): Observable<Bot> {
    return this.apiService.get<Bot>(`/api/user/bots/${botId}`);
  }

  createBot(data: CreateBotRequest): Observable<Bot> {
    return this.apiService.post<Bot>('/api/user/bots', data);
  }

  updateBot(botId: string, data: UpdateBotRequest): Observable<Bot> {
    return this.apiService.put<Bot>(`/api/user/bots/${botId}`, data);
  }

  deleteBot(botId: string): Observable<void> {
    return this.apiService.delete<void>(`/api/user/bots/${botId}`);
  }

  setBotActive(botId: string, active: boolean): Observable<Bot> {
    return this.apiService.patch<Bot>(`/api/user/bots/${botId}/active`, { active });
  }

  /** Fase 9: versionado. Publicar versión actual. */
  publishVersion(botId: string): Observable<{ id: number; versionNumber: number; status: string; createdAt: string }> {
    return this.apiService.post(`/api/user/bots/${botId}/versions/publish`, {});
  }

  listVersions(botId: string): Observable<Array<{ id: number; versionNumber: number; status: string; createdAt: string }>> {
    return this.apiService.get(`/api/user/bots/${botId}/versions`);
  }

  setPublishedVersion(botId: string, versionId: number): Observable<unknown> {
    return this.apiService.put(`/api/user/bots/${botId}/versions/published`, { versionId });
  }
}
