import { z } from 'zod';

export const createCarrierSchema = z.object({
  name:         z.string().min(1, 'Name is required'),
  scac:         z.string().min(2).max(4).toUpperCase().nullish(),
  country:      z.string().default('CA'),
  province:     z.string().length(2, 'Province must be a 2-letter code').nullish(),
  website:      z.string().min(1).nullish(),
  logoUrl:      z.string().min(1).nullish(),
  contactName:  z.string().min(1).nullish(),
  contactEmail: z.string().email().nullish(),
  contactPhone: z.string().min(1).nullish(),
  notes:        z.string().nullish(),
});

export const updateCarrierSchema = createCarrierSchema.partial().extend({
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});

export const carrierQuerySchema = z.object({
  status:       z.enum(['ACTIVE', 'INACTIVE']).optional(),
  search:       z.string().optional(),
  page:         z.coerce.number().int().positive().default(1),
  limit:        z.coerce.number().int().positive().max(100).default(20),
  withServices: z.preprocess(v => v === 'true' || v === true, z.boolean()).optional(),
});

export const createCarrierServiceSchema = z.object({
  serviceCode:  z.string().min(1, 'Service code is required').toUpperCase(),
  serviceName:  z.string().min(1, 'Service name is required'),
  serviceType:  z.enum(['LTL', 'FTL', 'PARCEL', 'COURIER', 'INTERMODAL']),
  transitDays:  z.coerce.number().int().positive().nullish(),
  notes:        z.string().nullish(),
});

export const updateCarrierServiceSchema = createCarrierServiceSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const linkCarrierSchema = z.object({
  carrierId:     z.string().min(1, 'Carrier ID is required'),
  accountNumber: z.string().min(1).nullish(),
  isPreferred:   z.boolean().default(false),
  notes:         z.string().nullish(),
});

// Used by the Add Customer stepper — includes service IDs to assign atomically
export const assignCarrierSchema = z.object({
  carrierId:     z.string().min(1, 'Carrier ID is required'),
  accountNumber: z.string().min(1).nullish(),
  isPreferred:   z.boolean().default(false),
  notes:         z.string().nullish(),
  serviceIds:    z.array(z.string()).default([]),
});

export const updateCarrierLinkSchema = z.object({
  accountNumber: z.string().min(1).nullish(),
  isPreferred:   z.boolean().optional(),
  notes:         z.string().nullish(),
});

export type CreateCarrierInput        = z.infer<typeof createCarrierSchema>;
export type UpdateCarrierInput        = z.infer<typeof updateCarrierSchema>;
export type CarrierQuery              = z.infer<typeof carrierQuerySchema>;
export type CreateCarrierServiceInput = z.infer<typeof createCarrierServiceSchema>;
export type UpdateCarrierServiceInput = z.infer<typeof updateCarrierServiceSchema>;
export type LinkCarrierInput          = z.infer<typeof linkCarrierSchema>;
export type UpdateCarrierLinkInput    = z.infer<typeof updateCarrierLinkSchema>;
export type AssignCarrierInput        = z.infer<typeof assignCarrierSchema>;
