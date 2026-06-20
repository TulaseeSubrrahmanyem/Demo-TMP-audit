import { z } from 'zod';

export const createCustomerSchema = z.object({
  name:           z.string().min(1, 'Name is required'),
  businessNumber: z.string().min(9, 'Business number must be at least 9 characters').max(15),
  industry:       z.string().min(1, 'Industry is required'),
  province:       z.string().length(2, 'Province must be a 2-letter code'),
  website:        z.string().min(1).nullish(),
  logoUrl:        z.string().min(1).nullish(),
  currency:       z.string().default('CAD'),
  language:       z.string().default('EN'),
  timezone:       z.string().default('America/Toronto'),
  notes:          z.string().nullish(),

  contactName:           z.string().min(1, 'Contact name is required'),
  contactEmail:          z.string().email('Contact email must be a valid email'),
  contactPhone:          z.string().min(1, 'Contact phone is required'),
  contactAlternateEmail: z.string().email('Alternate email must be a valid email').nullish(),
  fax:                   z.string().nullish(),

  billingLine1:    z.string().min(1, 'Billing address line 1 is required'),
  billingLine2:    z.string().nullish(),
  billingCity:     z.string().min(1, 'Billing city is required'),
  billingProvince: z.string().length(2, 'Billing province must be a 2-letter code'),
  billingPostal:   z.string().min(1, 'Billing postal code is required'),
  billingCountry:  z.string().default('CA'),
});

export const updateCustomerSchema = createCustomerSchema.partial().extend({
  status: z.enum(['PENDING_SETUP', 'ACTIVE', 'INACTIVE']).optional(),
});

export const customerQuerySchema = z.object({
  status: z.enum(['PENDING_SETUP', 'ACTIVE', 'INACTIVE']).optional(),
  search: z.string().optional(),
  page:   z.coerce.number().int().positive().default(1),
  limit:  z.coerce.number().int().positive().max(100).default(20),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type CustomerQuery       = z.infer<typeof customerQuerySchema>;
