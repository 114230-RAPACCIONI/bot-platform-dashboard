import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import { AutomationRule, AutomationRuleRequest, AutomationExecution } from '../models/automation.model';

@Injectable({
  providedIn: 'root'
})
export class AutomationService {
  private base = '/api/automation';

  constructor(private api: ApiService) {}

  listRules(): Observable<AutomationRule[]> {
    return this.api.get<AutomationRule[]>(`${this.base}/rules`);
  }

  getRule(id: number): Observable<AutomationRule> {
    return this.api.get<AutomationRule>(`${this.base}/rules/${id}`);
  }

  createRule(request: AutomationRuleRequest): Observable<AutomationRule> {
    return this.api.post<AutomationRule>(`${this.base}/rules`, request);
  }

  updateRule(id: number, request: AutomationRuleRequest): Observable<AutomationRule> {
    return this.api.patch<AutomationRule>(`${this.base}/rules/${id}`, request);
  }

  deleteRule(id: number): Observable<void> {
    return this.api.delete<void>(`${this.base}/rules/${id}`);
  }

  listExecutions(ruleId: number, limit = 20): Observable<AutomationExecution[]> {
    return this.api.get<AutomationExecution[]>(`${this.base}/rules/${ruleId}/executions?limit=${limit}`);
  }
}
