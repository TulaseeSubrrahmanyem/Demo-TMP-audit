// SERVICE — dashboard
//
// Responsibility: Aggregate queries for dashboard metrics.
// These are read-only, report-style queries — no mutations here.
//
// Functions to implement:
//   getSummaryStats()     — COUNT invoices, SUM recovered amounts, compare to last month
//   getMonthlyTrend()     — GROUP BY month for last 6 months, return audited + discrepancy counts
//   getCarrierBreakdown() — GROUP BY carrier, COUNT invoices and discrepancies per carrier
//
// These queries will hit the DB via Prisma aggregations ($count, $sum, groupBy).
// For now they return hardcoded mock data — will be replaced once DB is connected.
