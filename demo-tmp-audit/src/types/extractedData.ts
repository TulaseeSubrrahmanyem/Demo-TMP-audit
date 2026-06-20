// Types for the invoice ↔ rules mapping step.
// If you already keep shared types in src/types/audit.ts, feel free to
// merge these in there instead — they're split out here just so the
// component file isn't also defining types inline.

export type DataType = "string" | "number" | "date";

export interface SchemaField {
  columnName: string;
  dataType: DataType;
  aliases?: Record<string, string[]>;
}

export interface ExtractedDataProps {
  invoiceData: Record<string, unknown>[];
  rateRules: Record<string, unknown>[];
  countryZones: Record<string, unknown>[];
  surchargeRules: Record<string, unknown>[];
  country: Record<string, unknown>[];
  onNext: (mapping: Record<string, string>) => void;
}