
// types/invoice.ts
export type DataType = "string" | "number" | "date";

export interface SchemaField {
  columnName: string;
  dataType: DataType;
  aliases?: Record<string, string[]>;
}