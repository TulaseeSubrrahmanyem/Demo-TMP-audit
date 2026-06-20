export const ERROR_META = {
  // ── AUTH ──────────────────────────────────────────────────────────────────
  UNAUTHORIZED:         { status: 401, message: 'Authentication required' },
  INVALID_CREDENTIALS:  { status: 401, message: 'Invalid email or password' },
  TOKEN_EXPIRED:        { status: 401, message: 'Session expired, please log in again' },
  TOKEN_INVALID:        { status: 401, message: 'Token is invalid or malformed' },
  USER_NOT_PROVISIONED: { status: 401, message: 'Account not set up — contact your administrator' },
  USER_INACTIVE:        { status: 403, message: 'Account is deactivated' },
  FORBIDDEN:            { status: 403, message: 'You do not have permission to perform this action' },

  // ── CUSTOMERS ─────────────────────────────────────────────────────────────
  CUSTOMER_NOT_FOUND:       { status: 404, message: 'Customer not found' },
  CUSTOMER_CODE_CONFLICT:   { status: 409, message: 'A customer with this customer code already exists' },
  BUSINESS_NUMBER_CONFLICT: { status: 409, message: 'A customer with this business number already exists' },

  // ── CARRIERS ──────────────────────────────────────────────────────────────
  CARRIER_NOT_FOUND:              { status: 404, message: 'Carrier not found' },
  CARRIER_SCAC_CONFLICT:          { status: 409, message: 'A carrier with this SCAC code already exists' },
  CARRIER_SERVICE_NOT_FOUND:      { status: 404, message: 'Carrier service not found' },
  CARRIER_SERVICE_CODE_CONFLICT:  { status: 409, message: 'A service with this code already exists for this carrier' },
  CUSTOMER_CARRIER_NOT_FOUND:         { status: 404, message: 'Carrier link not found for this customer' },
  CUSTOMER_CARRIER_CONFLICT:          { status: 409, message: 'This carrier is already linked to the customer' },
  CUSTOMER_CARRIER_SERVICE_NOT_FOUND: { status: 404, message: 'One or more service IDs are invalid for this carrier' },
  CUSTOMER_CARRIER_SERVICE_CONFLICT:  { status: 409, message: 'One or more services are already assigned to this carrier link' },
  CUSTOMER_ALREADY_ACTIVE:            { status: 409, message: 'Customer setup is already complete' },

  // ── INVOICES ──────────────────────────────────────────────────────────────
  INVOICE_NOT_FOUND:       { status: 404, message: 'Invoice not found' },
  INVOICE_ALREADY_EXISTS:  { status: 409, message: 'An invoice with this ID already exists' },
  INVOICE_LOCKED:          { status: 423, message: 'Invoice is locked and cannot be modified' },

  // ── VALIDATION ────────────────────────────────────────────────────────────
  VALIDATION_ERROR:        { status: 422, message: 'Validation failed' },
  MISSING_REQUIRED_FIELD:  { status: 422, message: 'A required field is missing' },

  // ── GENERAL ───────────────────────────────────────────────────────────────
  NOT_FOUND:               { status: 404, message: 'Resource not found' },
  INTERNAL_ERROR:          { status: 500, message: 'An unexpected error occurred' },
  SERVICE_UNAVAILABLE:     { status: 503, message: 'Service temporarily unavailable' },
} as const;

export type ErrorCode = keyof typeof ERROR_META;
