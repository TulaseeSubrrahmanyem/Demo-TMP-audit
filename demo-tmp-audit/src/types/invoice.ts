// export interface InvoiceRow {
//   trackingNumber: string;
//   country: string;
//   service: string;
//   zone: string;
//   weight: number;
//   actualCharge: number;
//   expectedCharge: number;
//   difference: number;
//   status: string;
// }

// types/invoice.ts
export type DataType = "string" | "number" | "date";

export interface SchemaField {
  columnName: string;
  dataType: DataType;
  aliases?: Record<string, string[]>;
}