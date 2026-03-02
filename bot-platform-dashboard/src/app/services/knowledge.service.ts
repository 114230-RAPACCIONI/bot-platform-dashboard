import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface KnowledgeChunkSummary {
  id: number;
  preview: string;
}

@Injectable({ providedIn: 'root' })
export class KnowledgeService {
  constructor(private apiService: ApiService) {}

  listChunks(botId: string): Observable<KnowledgeChunkSummary[]> {
    return this.apiService.get<KnowledgeChunkSummary[]>(`/api/knowledge/bots/${botId}/chunks`);
  }

  addKnowledge(botId: string, text: string): Observable<{ chunksSaved: number; botId: string }> {
    return this.apiService.post<{ chunksSaved: number; botId: string }>(`/api/knowledge/bots/${botId}/chunks`, { text });
  }

  deleteChunk(botId: string, chunkId: number): Observable<void> {
    return this.apiService.delete<void>(`/api/knowledge/bots/${botId}/chunks/${chunkId}`);
  }
}
