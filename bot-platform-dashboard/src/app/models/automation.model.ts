/** Regla de automatización. */
export interface AutomationRule {
  id: number;
  name: string;
  userId: number;
  triggerEventType: string;
  triggerFilters?: string;
  actions: string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/** Request para crear o actualizar regla. */
export interface AutomationRuleRequest {
  name: string;
  triggerEventType: string;
  triggerFilters?: string;
  actions: string;
  active?: boolean;
}

/** Ejecución de una regla (debug/historial). */
export interface AutomationExecution {
  id: number;
  ruleId: number;
  executedAt: string;
  success: boolean;
  payload?: string;
  errorMessage?: string;
}
