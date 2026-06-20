// VALIDATION — invoices
//
// Responsibility: Zod schemas for validating incoming request bodies and query params.
// Used by the validate middleware before the request reaches the controller.
//
// Schemas to implement:
//   createInvoiceSchema   — validates POST /invoices body
//                           (carrier, shipper, amount, status, date — all required with types)
//   updateInvoiceSchema   — validates PATCH /invoices/:id body
//                           (all fields optional — partial update)
//   invoiceQuerySchema    — validates GET /invoices query params
//                           (carrier?, status?, dateFrom?, dateTo?, page?, limit?)
//
// These schemas also auto-generate TypeScript types via z.infer<>
// so we don't duplicate type definitions in invoices.types.ts unnecessarily.
