export type AuditAction =
  | 'create_bot'
  | 'update_bot'
  | 'delete_bot'
  | 'create_api_key'
  | 'delete_api_key'
  | 'change_plan'
  | 'login';

export interface AuditEvent {
  id: number;
  userId: number;
  action: AuditAction;
  resourceType?: string;
  resourceId?: string;
  metadata?: string;
  ip?: string;
  createdAt: string;
}

export interface AuditPage {
  content: AuditEvent[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
