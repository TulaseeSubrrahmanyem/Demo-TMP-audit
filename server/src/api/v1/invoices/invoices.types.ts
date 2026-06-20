// TYPES — invoices
//
// Responsibility: TypeScript interfaces and types specific to the invoices feature.
// Types that are derived from Zod schemas live in validation.ts (via z.infer<>).
// This file holds types that are not directly tied to a schema.
//
// Types to define:
//   InvoiceStatus       — union type: 'Pending' | 'Audited' | 'Discrepancy Found' | 'Recovered'
//   InvoiceWithCarrier  — Invoice joined with Carrier relation from Prisma
//   InvoiceFilters      — shape of filter params passed to service functions
//   InvoiceSummary      — shape returned by getDiscrepancySummary() for the dashboard
