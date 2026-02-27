export enum InvoiceStatus {
  PAID = 'PAID',
  PENDING = 'PENDING',
  FAILED = 'FAILED'
}

export interface Invoice {
  id: number;
  organizationId?: number;
  userId: number;
  periodStart: string;
  periodEnd: string;
  amount: number;
  currency: string;
  status: InvoiceStatus;
  createdAt: string;
  filePath?: string;
}
