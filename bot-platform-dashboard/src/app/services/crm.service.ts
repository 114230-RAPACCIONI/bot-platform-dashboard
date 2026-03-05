import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import {
  Contact,
  Lead,
  ContactConversation,
  PageResponse,
  UpdateLeadRequest,
  CreateLeadRequest
} from '../models/crm.model';

@Injectable({
  providedIn: 'root'
})
export class CrmService {
  private base = '/api/crm';

  constructor(private api: ApiService) {}

  listContacts(params?: { botId?: string; channel?: string; page?: number; size?: number }): Observable<PageResponse<Contact>> {
    const q = new URLSearchParams();
    if (params?.botId) q.set('botId', params.botId);
    if (params?.channel) q.set('channel', params.channel);
    if (params?.page != null) q.set('page', String(params.page));
    if (params?.size != null) q.set('size', String(params.size));
    const query = q.toString();
    return this.api.get<PageResponse<Contact>>(query ? `${this.base}/contacts?${query}` : `${this.base}/contacts`);
  }

  getContact(id: number): Observable<Contact> {
    return this.api.get<Contact>(`${this.base}/contacts/${id}`);
  }

  listContactConversations(contactId: number, page = 0, size = 20): Observable<PageResponse<ContactConversation>> {
    return this.api.get<PageResponse<ContactConversation>>(
      `${this.base}/contacts/${contactId}/conversations?page=${page}&size=${size}`
    );
  }

  listLeads(page = 0, size = 20): Observable<PageResponse<Lead>> {
    return this.api.get<PageResponse<Lead>>(`${this.base}/leads?page=${page}&size=${size}`);
  }

  getLead(id: number): Observable<Lead> {
    return this.api.get<Lead>(`${this.base}/leads/${id}`);
  }

  updateLead(id: number, body: UpdateLeadRequest): Observable<Lead> {
    return this.api.patch<Lead>(`${this.base}/leads/${id}`, body);
  }

  createLeadFromContact(contactId: number, body?: CreateLeadRequest): Observable<Lead> {
    return this.api.post<Lead>(`${this.base}/contacts/${contactId}/leads`, body ?? {});
  }
}
