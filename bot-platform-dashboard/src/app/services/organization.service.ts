import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import {
  Organization,
  OrganizationMember,
  CreateOrganizationRequest,
  AddMemberRequest
} from '../models/organization.model';

@Injectable({ providedIn: 'root' })
export class OrganizationService {
  constructor(private apiService: ApiService) {}

  list(): Observable<Organization[]> {
    return this.apiService.get<Organization[]>('/api/auth/organizations');
  }

  create(request: CreateOrganizationRequest): Observable<Organization> {
    return this.apiService.post<Organization>('/api/auth/organizations', request);
  }

  getById(id: number): Observable<Organization> {
    return this.apiService.get<Organization>(`/api/auth/organizations/${id}`);
  }

  getMembers(organizationId: number): Observable<OrganizationMember[]> {
    return this.apiService.get<OrganizationMember[]>(`/api/auth/organizations/${organizationId}/members`);
  }

  addMember(organizationId: number, request: AddMemberRequest): Observable<OrganizationMember> {
    return this.apiService.post<OrganizationMember>(`/api/auth/organizations/${organizationId}/members`, request);
  }

  removeMember(organizationId: number, userId: number): Observable<void> {
    return this.apiService.delete<void>(`/api/auth/organizations/${organizationId}/members/${userId}`);
  }
}
