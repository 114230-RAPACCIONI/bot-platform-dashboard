/** Contacto del CRM (viene de /api/crm/contacts). */
export interface Contact {
  id: number;
  userId: number;
  botId?: string;
  displayName?: string;
  email?: string;
  phone?: string;
  metadata?: string;
  createdAt?: string;
  updatedAt?: string;
}

/** Conversación vinculada a un contacto. */
export interface ContactConversation {
  id: number;
  conversationId: string;
  botId?: string;
  channel?: string;
  startedAt?: string;
  endedAt?: string;
}

/** Lead del CRM. */
export interface Lead {
  id: number;
  contactId: number;
  stage?: string;
  source?: string;
  assignedTo?: number;
  score?: number;
  metadata?: string;
  createdAt?: string;
  updatedAt?: string;
}

/** Respuesta paginada del backend (Spring Page). */
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first?: boolean;
  last?: boolean;
}

/** Body para actualizar un lead (PATCH). */
export interface UpdateLeadRequest {
  stage?: string;
  assignedTo?: number;
}

/** Body para crear lead desde contacto (POST). */
export interface CreateLeadRequest {
  stage?: string;
  source?: string;
}
