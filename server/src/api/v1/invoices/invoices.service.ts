// SERVICE — invoices
//
// Responsibility: Business logic and database access for invoices.
// This is where Prisma queries live. Controller calls these functions.
//
// Functions to implement:
//   findAllInvoices(filters)          — fetch invoices with optional filters (carrier, status, date range)
//   findInvoiceById(id)               — fetch a single invoice by ID
//   createInvoice(data)               — insert a new invoice record
//   updateInvoice(id, data)           — update invoice fields
//   deleteInvoice(id)                 — soft-delete or hard-delete invoice
//   getDiscrepancySummary()           — aggregate totals for dashboard summary card
//
// Throws ApiError for not-found, validation failures, or DB errors.
// Never imports express Request/Response — stays framework-agnostic.
