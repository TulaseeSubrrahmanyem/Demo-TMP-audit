import { useEffect, useState, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  getMasterLabels,
  saveAliases,
  saveMappedInvoice,
  saveRawInvoice,
} from "@/api/invoiceMapping.api";

import type { DataType, SchemaField, ExtractedDataProps } from "@/types/extractedData";
import { mapPgType, getSchema, findBestMatch } from "@/utils/schemaMapping";
import { InlineCombobox } from "./InlineCombobox";
import { AddFieldModal } from "./AddFieldModal";
import { StatusBadge } from "./StatusBadge";

// ─────────────────────────────────────────────────────────────────────────
// This step lets the user map invoice columns to master rule fields before
// the audit runs. On "Continue Audit" it saves the raw upload, saves any
// new column-name aliases, then saves the mapped invoice rows.
// ─────────────────────────────────────────────────────────────────────────

export default function ExtractedData({
  invoiceData,
  onNext,
}: ExtractedDataProps) {
  // ── State ────────────────────────────────────────────────────────────
  const [editableInvoiceData, setEditableInvoiceData] = useState(invoiceData);
  const [masterFields, setMasterFields] = useState<SchemaField[]>([]);
  const [customRules, setCustomRules] = useState<SchemaField[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [autoMapped, setAutoMapped] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Add-new-field modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addTargetField, setAddTargetField] = useState<SchemaField | null>(null);

  // ── Derived values ───────────────────────────────────────────────────
  const invoiceSchema = useMemo(
    () => getSchema(editableInvoiceData),
    [editableInvoiceData]
  );

  const usedFields = useMemo(() => Object.values(mapping), [mapping]);

  const mismatches = useMemo(
    () =>
      invoiceSchema.filter((f) => {
        const rule = customRules.find((r) => r.columnName === mapping[f.columnName]);
        return rule && rule.dataType !== f.dataType;
      }),
    [invoiceSchema, customRules, mapping]
  );

  const mappedCount = useMemo(
    () => invoiceSchema.filter((f) => mapping[f.columnName]).length,
    [invoiceSchema, mapping]
  );

  // ── Effects ──────────────────────────────────────────────────────────

  // Load master rule fields once on mount.
  useEffect(() => {
    async function load() {
      try {
        const result = await getMasterLabels();
        const fields: SchemaField[] = result.data.map((row: any) => ({
          columnName: row.labelName,
          dataType: mapPgType(row.dataType),
          aliases: row.aliases || {},
        }));
        setMasterFields(fields);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load master fields");
      }
    }
    load();
  }, []);

  // Keep customRules in sync with masterFields (customRules is what's
  // actually editable/extended via "Add new rule field").
  useEffect(() => {
    if (masterFields.length) setCustomRules(masterFields);
  }, [masterFields]);

  // Auto-map invoice columns to rule fields once, the first time both are
  // available. Doesn't re-run after that so it never clobbers manual edits.
  useEffect(() => {
    if (!customRules.length || autoMapped) return;

    const autoMapping: Record<string, string> = {};

    invoiceSchema.forEach((invoiceField: SchemaField) => {
      const match = findBestMatch(invoiceField.columnName, customRules);
      if (match) {
        autoMapping[invoiceField.columnName] = match.columnName;
      }
    });

    setMapping(autoMapping);
    setAutoMapped(true);
  }, [customRules, invoiceSchema, autoMapped]);

  // ── Handlers ─────────────────────────────────────────────────────────

  function handleChange(invoiceColumnName: string, ruleColumnName: string) {
    setMapping((prev) => {
      const next = { ...prev };
      if (!ruleColumnName) delete next[invoiceColumnName];
      else next[invoiceColumnName] = ruleColumnName;
      return next;
    });
  }

  async function handleAddNew(name: string, type: DataType) {
    const response = await fetch("/api/v1/invoice-mapping/master-labels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ labelName: name, dataType: type }),
    });

    if (!response.ok) {
      toast.error("Failed to create field");
      throw new Error("API error");
    }

    const result = await response.json();
    const newRule: SchemaField = {
      columnName: result.data.labelName,
      dataType: result.data.dataType,
    };

    setCustomRules((prev) => [...prev, newRule]);

    if (addTargetField) {
      setMapping((prev) => ({ ...prev, [addTargetField.columnName]: newRule.columnName }));
    }

    toast.success("Field created and mapped");
  }

  function handleConvertType(columnName: string, targetType: DataType) {
    setEditableInvoiceData((prev) =>
      prev.map((row) => {
        const value = row[columnName];
        let converted = value;

        if (targetType === "number") {
          converted = Number(String(value).replace(/[$,]/g, "").trim());
        } else if (targetType === "date") {
          const str = String(value).trim();

          if (/^\d{8}$/.test(str)) {
            // DHL date format: YYYYMMDD
            converted = `${str.slice(0, 4)}-${str.slice(4, 6)}-${str.slice(6, 8)}`;
          } else {
            const d = new Date(str);
            if (!isNaN(d.getTime())) {
              converted = d.toISOString().split("T")[0];
            }
          }
        } else {
          converted = String(value);
        }

        return { ...row, [columnName]: converted };
      })
    );

    toast.success(`${columnName} converted to ${targetType}`);
  }

  function handleFixAllTypes() {
    mismatches.forEach((invoiceField) => {
      const mappedRule = customRules.find(
        (r) => r.columnName === mapping[invoiceField.columnName]
      );
      if (!mappedRule) return;
      handleConvertType(invoiceField.columnName, mappedRule.dataType);
    });
  }

  async function handleNext() {
    if (mismatches.length) {
      toast.error("Fix type mismatches before continuing.");
      return;
    }

    if (isSubmitting) return; // guards against a double click firing this twice
    setIsSubmitting(true);

    const errors: string[] = [];

    try {
      // Group invoice rows by invoice number so each invoice is saved once.
      const groupedInvoices = invoiceData.reduce((acc: Record<string, any[]>, row: any) => {
        const invoiceId = row["Invoice Number"] || row.invoiceNumber || "UNKNOWN";
        if (!acc[invoiceId]) acc[invoiceId] = [];
        acc[invoiceId].push(row);
        return acc;
      }, {});

      // 1. Save raw upload (one call per invoice)
      for (const [invoiceId, rows] of Object.entries(groupedInvoices)) {
        try {
          await saveRawInvoice({
            invoiceId,
            customerId: "customer-id",
            carrierId: "carrier-id",
            fileName: "uploaded-file.csv",
            rawData: rows,
          });
        } catch (err) {
          console.error("RAW SAVE FAILED", invoiceId, err);
          errors.push(`Raw Upload Failed (${invoiceId})`);
        }
      }

      // 2. Save any new column-name aliases
      const aliasMappings = Object.entries(mapping).map(([invoiceColumn, masterColumn]) => ({
        aliasName: invoiceColumn,
        labelName: masterColumn,
      }));

      try {
        await saveAliases({ carrierName: "DHL", mappings: aliasMappings });
      } catch (err) {
        console.error("SAVE ALIAS FAILED", err);
        errors.push("Alias Save Failed");
      }

      // 3. Save the mapped invoice rows
      const mappedInvoices = editableInvoiceData.map((row) => {
        const transformed: Record<string, any> = {};
        Object.entries(mapping).forEach(([invoiceColumn, masterColumn]) => {
          transformed[masterColumn] = row[invoiceColumn];
        });
        return transformed;
      });

      try {
        await saveMappedInvoice({
          customerId: "customer-id",
          carrierId: "carrier-id",
          invoices: mappedInvoices,
        });
      } catch (err) {
        console.error("SAVE MAPPED FAILED", err);
        errors.push("Mapped Invoice Save Failed");
      }

      if (errors.length) {
        toast.error(errors.join(" | "));
      } else {
        toast.success("Upload Completed");
      }

      // Continue regardless of individual save failures — errors are
      // surfaced via toast above so the user can retry/report, but a
      // partial failure shouldn't block the rest of the audit flow.
      onNext(mapping);
    } finally {
      setIsSubmitting(false);
    }
  }

  // ── Render ───────────────────────────────────────────────────────────

  return (
    <div className="rounded-3xl bg-white border border-slate-200 shadow-lg p-8">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-slate-900">Invoice ↔ Rules Mapping</h2>
        <p className="mt-2 text-slate-500">
          Map invoice fields with audit rule fields before running validation.
        </p>
      </div>

      <div className="mb-4 flex items-center gap-4 text-sm text-slate-500">
        <span>
          <strong className="text-slate-800">{mappedCount}</strong> / {invoiceSchema.length} mapped
        </span>

        {mismatches.length > 0 && (
          <span className="text-red-600 font-medium">
            ⚠ {mismatches.length} type mismatch{mismatches.length > 1 ? "es" : ""}
          </span>
        )}

        {mismatches.length > 0 && (
          <Button size="sm" variant="outline" onClick={handleFixAllTypes}>
            Fix All Types
          </Button>
        )}

        {masterFields.length === 0 && (
          <span className="text-slate-400 animate-pulse">Loading rule fields…</span>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-900 hover:bg-slate-900">
              <TableHead className="text-white font-semibold">Invoice Column</TableHead>
              <TableHead className="text-white font-semibold">Invoice Type</TableHead>
              <TableHead className="text-white font-semibold">Rule Column</TableHead>
              <TableHead className="text-white font-semibold">Rule Type</TableHead>
              <TableHead className="text-white font-semibold">Status</TableHead>
            </TableRow>
          </TableHeader>
        </Table>

        <div className="max-h-[600px] overflow-y-auto">
          <Table>
            <TableBody>
              {invoiceSchema.map((invoiceField) => {
                const mappedRule = customRules.find(
                  (r) => r.columnName === mapping[invoiceField.columnName]
                );

                return (
                  <TableRow key={invoiceField.columnName}>
                    <TableCell className="font-medium text-sm">
                      {invoiceField.columnName}
                    </TableCell>

                    <TableCell>
                      <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                        {invoiceField.dataType}
                      </Badge>
                    </TableCell>

                    <TableCell className="w-[420px]">
                      <InlineCombobox
                        invoiceField={invoiceField}
                        customRules={customRules}
                        value={mapping[invoiceField.columnName] ?? ""}
                        usedFields={usedFields}
                        onChange={(val) => handleChange(invoiceField.columnName, val)}
                        onAddNew={() => {
                          setAddTargetField(invoiceField);
                          setAddModalOpen(true);
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      {mappedRule ? (
                        <Badge className="bg-violet-100 text-violet-700 hover:bg-violet-100">
                          {mappedRule.dataType}
                        </Badge>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </TableCell>

                    <TableCell>
                      <StatusBadge
                        invoiceField={invoiceField}
                        customRules={customRules}
                        mapping={mapping}
                      />
                      {mappedRule && mappedRule.dataType !== invoiceField.dataType && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleConvertType(invoiceField.columnName, mappedRule.dataType)
                          }
                        >
                          Fix Type
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <Button
          size="lg"
          className="bg-slate-900 hover:bg-slate-800 text-white"
          onClick={handleNext}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Saving…" : "Continue Audit →"}
        </Button>
      </div>

      <AddFieldModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        invoiceField={addTargetField}
        onAdd={handleAddNew}
      />
    </div>
  );
}