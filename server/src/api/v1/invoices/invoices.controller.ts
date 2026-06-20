// CONTROLLER — invoices
//
// Responsibility: HTTP layer only.
// Reads from req (params, body, query), calls the service, sends res.
// Never touches Prisma or business logic directly — that lives in the service.
//
// Functions to implement:
//   getAllInvoices(req, res)   — GET    /api/v1/invoices
//   getInvoiceById(req, res)  — GET    /api/v1/invoices/:id
//   createInvoice(req, res)   — POST   /api/v1/invoices
//   updateInvoice(req, res)   — PATCH  /api/v1/invoices/:id
//   deleteInvoice(req, res)   — DELETE /api/v1/invoices/:id
//
// All responses go through ApiResponse utility for a consistent shape.
// All errors are passed to next(error) so errorHandler middleware catches them.
