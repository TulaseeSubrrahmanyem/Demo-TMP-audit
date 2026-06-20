import type { CarrierStatus, ServiceType } from '../../../generated/prisma/enums';

export type { CarrierStatus, ServiceType };

export interface CarrierSummary {
  id: string;
  carrierCode: string;
  name: string;
  scac: string | null;
  country: string;
  province: string | null;
  status: CarrierStatus;
  createdAt: Date;
  _count: { customerCarriers: number };
}

export interface CarrierFilters {
  status?: CarrierStatus;
  search?: string;
  page: number;
  limit: number;
}
