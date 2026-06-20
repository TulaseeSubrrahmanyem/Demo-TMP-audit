import type { CustomerStatus } from '../../../generated/prisma/enums';

export type { CustomerStatus };

export interface CustomerSummary {
  id: string;
  customerCode: string;
  name: string;
  status: CustomerStatus;
  contactName: string;
  contactEmail: string;
  province: string;
  industry: string;
  createdAt: Date;
  _count: { customerCarriers: number };
}

export interface CustomerFilters {
  status?: CustomerStatus;
  search?: string;
  page: number;
  limit: number;
}
