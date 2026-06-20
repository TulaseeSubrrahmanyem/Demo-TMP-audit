// ROUTES — dashboard
//
// Route map:
//   GET /api/v1/dashboard/summary   → getSummary       (protected)
//   GET /api/v1/dashboard/trend     → getMonthlyTrend  (protected)
//   GET /api/v1/dashboard/carriers  → getCarrierStats  (protected)
//
// All dashboard routes are protected — must be authenticated to access.
// Exported as an Express Router, mounted in src/routes.ts
