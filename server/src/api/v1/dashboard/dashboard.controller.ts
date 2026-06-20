// CONTROLLER — dashboard
//
// Responsibility: HTTP layer for dashboard summary data.
//
// Functions to implement:
//   getSummary(req, res)  — GET /api/v1/dashboard/summary
//                           returns invoicesAudited, discrepanciesFound, amountRecovered
//                           + month-over-month trend percentages
//   getMonthlyTrend(req, res) — GET /api/v1/dashboard/trend
//                               returns last 6 months of audited vs discrepancies data
//                               used by the frontend bar chart
//   getCarrierStats(req, res) — GET /api/v1/dashboard/carriers
//                               returns per-carrier invoice and discrepancy counts
