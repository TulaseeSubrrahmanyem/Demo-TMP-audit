// types/pgTypeMap.ts
import { DataType } from "./invoice";   // ← fixed

export function mapPgType(pgType: string): DataType {
  if (pgType.includes("char") || pgType.includes("text")) return "string";
  if (pgType.includes("int") || pgType.includes("numeric") || pgType.includes("decimal")) return "number";
  if (pgType.includes("date") || pgType.includes("timestamp")) return "date";
  return "string";
}