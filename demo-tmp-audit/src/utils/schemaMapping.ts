// Pure helpers for inferring invoice column types and auto-matching them
// against the master rule fields. Nothing in this file touches React state,
// so it's easy to unit test on its own.

import type { DataType, SchemaField } from "@/types/extractedData";

/**
 * Maps a Postgres column type to one of our three simplified data types.
 *
 * NOTE: you already have src/types/pgTypeMap.ts — check whether this
 * duplicates a function that lives there already, and import from there
 * instead if so.
 */
export function mapPgType(type: string): DataType {
  const t = type.toLowerCase();
  if (
    t.includes("numeric") ||
    t.includes("integer") ||
    t.includes("bigint") ||
    t.includes("double")
  ) {
    return "number";
  }
  if (t.includes("date") || t.includes("timestamp")) {
    return "date";
  }
  return "string";
}

/**
 * Strips whitespace, underscores, dashes, parens and slashes so two column
 * names can be compared regardless of formatting
 * (e.g. "Invoice Number" vs "invoice_number").
 */
export function normalize(text: string): string {
  return String(text)
    .toLowerCase()
    .replace(/[\s_\-()/]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

/**
 * Detects whether a column's values are numbers, dates, or plain strings,
 * sampling the first 20 non-empty rows.
 */
export function detectColumnType(
  data: Record<string, unknown>[],
  column: string
): DataType {
  const values = data
    .slice(0, 20)
    .map((row) => row[column])
    .filter((v) => v !== null && v !== undefined && v !== "");

  if (!values.length) return "string";

  const allNumbers = values.every((v) => typeof v === "number");
  if (allNumbers) return "number";

  const allDates = values.every(
    (v) => typeof v === "string" && !isNaN(Date.parse(v))
  );
  if (allDates) return "date";

  return "string";
}

/**
 * Builds a SchemaField[] from the first row of a dataset, inferring each
 * column's data type.
 */
export function getSchema(data: Record<string, unknown>[]): SchemaField[] {
  if (!data.length) return [];

  return Object.keys(data[0]).map((column) => ({
    columnName: column,
    dataType: detectColumnType(data, column),
  }));
}

/**
 * Finds the best-matching rule field for an invoice column: an exact match
 * (against the column name or any known alias) wins immediately, otherwise
 * falls back to a word-overlap score and requires at least 75% overlap.
 *
 * NOTE: the original version of this function accepted an `invoiceType`
 * param that was never actually used in the matching logic — dropped here.
 * If you were planning to factor data type into the match score, that logic
 * still needs to be added.
 */
export function findBestMatch(
  invoiceColumn: string,
  rules: SchemaField[]
): SchemaField | null {
  const invoice = normalize(invoiceColumn);

  let bestMatch: SchemaField | null = null;
  let bestScore = 0;

  for (const rule of rules) {
    const aliases = Object.values(rule.aliases || {}).flat() as string[];
    const candidates = [rule.columnName, ...aliases];

    for (const candidate of candidates) {
      if (normalize(candidate) === invoice) {
        return rule;
      }

      const invoiceWords = invoiceColumn
        .toLowerCase()
        .split(/[\s_\-()/]+/)
        .filter(Boolean);

      const candidateWords = candidate
        .toLowerCase()
        .split(/[\s_\-()/]+/)
        .filter(Boolean);

      const commonWords = invoiceWords.filter((w) =>
        candidateWords.includes(w)
      );

      const score =
        commonWords.length / Math.max(invoiceWords.length, candidateWords.length);

      if (score > bestScore && score >= 0.75) {
        bestScore = score;
        bestMatch = rule;
      }
    }
  }

  return bestMatch;
}