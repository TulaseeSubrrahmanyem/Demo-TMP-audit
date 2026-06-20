// ROUTES — invoices
//
// Responsibility: Wire HTTP methods + paths to controller functions.
// Also applies route-level middleware (auth guard, request validation).
//
// Route map:
//   GET    /api/v1/invoices       → getAllInvoices   (protected)
//   GET    /api/v1/invoices/:id   → getInvoiceById   (protected)
//   POST   /api/v1/invoices       → createInvoice    (protected, validate body)
//   PATCH  /api/v1/invoices/:id   → updateInvoice    (protected, validate body)
//   DELETE /api/v1/invoices/:id   → deleteInvoice    (protected, admin only)
//
// Middleware order per route: authMiddleware → validate(schema) → controller
// Exported as an Express Router, mounted in src/routes.ts
