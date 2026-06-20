import { useEffect, useState, useMemo, useRef } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {  getMasterLabels,  saveAliases ,saveMappedInvoice,saveRawInvoice} from "@/api/invoiceMapping.api";
import { Command, CommandInput, CommandList, CommandItem } from "cmdk";

// ─── Types ────────────────────────────────────────────────────────────────────

type DataType = "string" | "number" | "date";

interface SchemaField {
  columnName: string;
  dataType: DataType;
  aliases?: Record<string, string[]>;
}

interface ExtractedDataProps {
  invoiceData: Record<string, unknown>[];
  rateRules: Record<string, unknown>[];
  countryZones: Record<string, unknown>[];
  surchargeRules: Record<string, unknown>[];
  country: Record<string, unknown>[];
  onNext: (mapping: Record<string, string>) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────



function mapPgType(type: string): DataType {
  const t = type.toLowerCase();
  if (t.includes("numeric") || t.includes("integer") || t.includes("bigint") || t.includes("double")) return "number";
  if (t.includes("date") || t.includes("timestamp")) return "date";
  return "string";
}

// ─── Inline Combobox ──────────────────────────────────────────────────────────
// Renders as a dropdown directly in the table row.
// cmdk virtualizes the list — only visible items are painted, NOT all 254 at once.

interface InlineComboboxProps {
  invoiceField: SchemaField;
  customRules: SchemaField[];
  value: string;
  usedFields: string[];
  onChange: (val: string) => void;
  onAddNew: () => void;
}

function InlineCombobox({
  invoiceField,
  customRules,
  value,
  usedFields,
  onChange,
  onAddNew,
}: InlineComboboxProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const selectedLabel = value || "Select field…";

  return (
    <div ref={ref} className="relative w-[260px]">
      {/* Trigger button — looks like a select */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-3 py-1.5 text-sm border border-slate-200 rounded-md bg-white hover:border-slate-400 transition-colors"
      >
        <span className={value ? "text-slate-800 font-mono" : "text-slate-400"}>
          {selectedLabel}
        </span>
        <span className="text-slate-400 ml-2">▾</span>
      </button>

      {/* Dropdown — only renders when open */}
      {open && (
        <div className="absolute z-50 top-full mt-1 left-0 w-full bg-white border border-slate-200 rounded-md shadow-lg overflow-hidden">
          <Command>
            <CommandInput
              placeholder="Search field…"
              autoFocus
              className="border-b border-slate-100 px-3 py-2 text-sm outline-none w-full"
            />
            <CommandList className="max-h-52 overflow-y-auto">
              {/* Clear option */}
              {value && (
                <CommandItem
                  value="__clear__"
                  onSelect={() => { onChange(""); setOpen(false); }}
                  className="px-3 py-2 text-sm text-slate-400 cursor-pointer hover:bg-slate-50"
                >
                  — Clear mapping
                </CommandItem>
              )}

              {customRules.map((rule) => {
                const isSelected = rule.columnName === value;
                const isUsed = usedFields.includes(rule.columnName) && !isSelected;
                const isMismatch = rule.dataType !== invoiceField.dataType;

                return (
                  <CommandItem
                    key={rule.columnName}
                    value={rule.columnName}
                    disabled={isUsed}
                    onSelect={(val) => {
                      if (!isUsed) { onChange(val); setOpen(false); }
                    }}
                    className={[
                      "px-3 py-2 text-sm flex items-center justify-between gap-2 cursor-pointer",
                      isSelected ? "bg-slate-900 text-white" : "",
                      isUsed ? "opacity-40 cursor-not-allowed" : "hover:bg-slate-50",
                    ].join(" ")}
                  >
                    <span className="font-mono truncate">{rule.columnName}</span>
                    <span className="flex items-center gap-1 shrink-0">
                      <span className={[
                        "text-xs px-1.5 py-0.5 rounded",
                        isSelected ? "bg-slate-700 text-slate-200" : "bg-violet-100 text-violet-700",
                      ].join(" ")}>
                        {rule.dataType}
                      </span>
                      {isMismatch && !isSelected && (
                        <span className="text-xs text-amber-500">⚠</span>
                      )}
                    </span>
                  </CommandItem>
                );
              })}

              {/* Add new field option */}
              <CommandItem
                value="__add_new__"
                onSelect={() => { setOpen(false); onAddNew(); }}
                className="px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 cursor-pointer border-t border-slate-100"
              >
                + Add new rule field
              </CommandItem>
            </CommandList>
          </Command>
        </div>
      )}
    </div>
  );
}

// ─── Add New Field Modal ───────────────────────────────────────────────────────

interface AddFieldModalProps {
  open: boolean;
  onClose: () => void;
  invoiceField: SchemaField | null;
  onAdd: (name: string, type: DataType) => Promise<void>;
}

function AddFieldModal({ open, onClose, invoiceField, onAdd }: AddFieldModalProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<DataType>(invoiceField?.dataType ?? "string");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) { setName(""); setType(invoiceField?.dataType ?? "string"); }
  }, [open, invoiceField]);

  async function handleAdd() {
    if (!name.trim()) { toast.error("Enter a field name"); return; }
    setSaving(true);
    try { await onAdd(name.trim(), type); onClose(); }
    finally { setSaving(false); }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Add new rule field</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <p className="text-sm text-slate-500">
            For invoice column:{" "}
            <span className="font-mono text-blue-700">{invoiceField?.columnName}</span>
          </p>
          <Input
            autoFocus
            placeholder="Field name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <div className="flex gap-2">
            {(["string", "number", "date"] as DataType[]).map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={[
                  "flex-1 py-1.5 rounded text-sm font-medium border transition-colors",
                  type === t
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-200 hover:border-slate-400",
                ].join(" ")}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button
              className="flex-1 bg-slate-900 hover:bg-slate-800 text-white"
              onClick={handleAdd}
              disabled={saving}
            >
              {saving ? "Saving…" : "Add Field"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({
  invoiceField,
  customRules,
  mapping,
}: {
  invoiceField: SchemaField;
  customRules: SchemaField[];
  mapping: Record<string, string>;
}) {
  const selectedRule = customRules.find(
    (r) => r.columnName === mapping[invoiceField.columnName]
  );
  if (!selectedRule)
    return (
      <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50">
        Not Mapped
      </Badge>
    );
  if (selectedRule.dataType === invoiceField.dataType)
    return (
      <Badge variant="outline" className="text-emerald-600 border-emerald-300 bg-emerald-50">
        ✓ Valid
      </Badge>
    );
  return (
    <Badge variant="outline" className="text-red-600 border-red-300 bg-red-50">
      Type Mismatch
    </Badge>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ExtractedData({
  invoiceData,
  rateRules,
  countryZones,
  surchargeRules,
  onNext,
}: ExtractedDataProps) {
  const [editableInvoiceData, setEditableInvoiceData] =  useState(invoiceData);

const invoiceSchema = useMemo(
  () => getSchema(editableInvoiceData),
  [editableInvoiceData]
);
  const [masterFields, setMasterFields] = useState<SchemaField[]>([]);
  const [customRules, setCustomRules] = useState<SchemaField[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [autoMapped, setAutoMapped] = useState(false);
const [validationErrors,
  setValidationErrors] =
  useState<any[]>([]);
  // Add-new modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addTargetField, setAddTargetField] = useState<SchemaField | null>(null);

function detectColumnType(
  data: Record<string, unknown>[],
  column: string
): DataType {

  const values = data
    .slice(0, 20)
    .map(row => row[column])
    .filter(v => v !== null && v !== undefined && v !== "");
console.log("comlumn values",column, values.slice(0, 5)); 
  if (!values.length) {
    return "string";
  }

  const allNumbers = values.every(
    v => typeof v === "number"
  );

  if (allNumbers) {
    return "number";
  }

  const allDates = values.every(
    v =>
      typeof v === "string" &&
      !isNaN(Date.parse(v))
  );

  if (allDates) {
    return "date";
  }

  return "string";
}

function getSchema(
  data: Record<string, unknown>[]
): SchemaField[] {

  if (!data.length) return [];

  return Object.keys(data[0]).map(
    (column) => ({
      columnName: column,
      dataType: detectColumnType(
        data,
        column
      ),
    })
  );
}
  // Load master labels once
  useEffect(() => {
    async function load() {
      try {
        const result = await getMasterLabels();
       const fields: SchemaField[] =
          result.data.map((row: any) => ({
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

  useEffect(() => {
    if (masterFields.length) setCustomRules(masterFields);
  }, [masterFields]);

  // Auto-map once

function normalize(text: string) {
  return String(text)
    .toLowerCase()
    .replace(/[\s_\-()/]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function findBestMatch(
  invoiceColumn: string,
  invoiceType: DataType,
  rules: SchemaField[]
) {
  const invoice = normalize(invoiceColumn);

  let bestMatch: SchemaField | null = null;
  let bestScore = 0;

  for (const rule of rules) {
    const aliases = Object.values(
      rule.aliases || {}
    ).flat() as string[];

    const candidates = [
      rule.columnName,
      ...aliases,
    ];

    for (const candidate of candidates) {
      const normalizedCandidate =
        normalize(candidate);

      // Exact Match
      if (
        normalizedCandidate === invoice
      ) {
        return rule;
      }

      const invoiceWords =
        invoiceColumn
          .toLowerCase()
          .split(/[\s_\-()/]+/)
          .filter(Boolean);

      const candidateWords =
        candidate
          .toLowerCase()
          .split(/[\s_\-()/]+/)
          .filter(Boolean);

      const commonWords =
        invoiceWords.filter((w) =>
          candidateWords.includes(w)
        );

      const score =
        commonWords.length /
        Math.max(
          invoiceWords.length,
          candidateWords.length
        );

      if (
        score > bestScore &&
        score >= 0.75
      ) {
        bestScore = score;
        bestMatch = rule;
      }
    }
  }

  return bestMatch;
}

useEffect(() => {
  console.log(
    "Invoice Fields",
    invoiceSchema
  );

  console.log(
    "Master Fields",
    customRules.filter(
      (x) => Object.keys(x.aliases || {}).length > 0
    )
  );
}, [invoiceSchema, customRules]);



useEffect(() => {

  if (!customRules.length || autoMapped) {
    return;
  }

  const autoMapping: Record<string, string> = {};

  invoiceSchema.forEach((invoiceField: SchemaField) => {

    const match = findBestMatch(
      invoiceField.columnName,
      invoiceField.dataType,   // ← added this
      customRules
    );

    if (match) {
      autoMapping[invoiceField.columnName] = match.columnName;
    }
  });

  setMapping(autoMapping);
  setAutoMapped(true);

}, [customRules, invoiceSchema, autoMapped]);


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
    if (!response.ok) { toast.error("Failed to create field"); throw new Error("API error"); }
    const result = await response.json();
    const newRule: SchemaField = { columnName: result.data.labelName, dataType: result.data.dataType };
    setCustomRules((prev) => [...prev, newRule]);
    if (addTargetField) {
      setMapping((prev) => ({ ...prev, [addTargetField.columnName]: newRule.columnName }));
    }
    toast.success("Field created and mapped");
  }

  function handleFixAllTypes() {

  mismatches.forEach((invoiceField) => {

    const mappedRule = customRules.find(
      (r) =>
        r.columnName ===
        mapping[invoiceField.columnName]
    );

    if (!mappedRule) return;

    handleConvertType(
      invoiceField.columnName,
      mappedRule.dataType
    );

  });

}

  function handleConvertType(
    columnName: string,
    targetType: DataType
) {

  setEditableInvoiceData((prev) =>
    prev.map((row) => {

      const value = row[columnName];

      let converted = value;

      if (targetType === "number") {

        converted = Number(
          String(value)
            .replace(/[$,]/g, "")
            .trim()
        );

      } else if (
        targetType === "date"
      ) {

        const str =
          String(value).trim();

        // DHL format
        if (
          /^\d{8}$/.test(str)
        ) {

          converted =
            `${str.slice(0,4)}-${str.slice(4,6)}-${str.slice(6,8)}`;

        } else {

          const d =
            new Date(str);

          if (
            !isNaN(d.getTime())
          ) {

            converted =
              d.toISOString()
                .split("T")[0];

          }
        }

      } else {

        converted =
          String(value);

      }

      return {
        ...row,
        [columnName]: converted,
      };
    })
  );

  toast.success(
    `${columnName} converted to ${targetType}`
  );
}

async function handleNext() {

  if (mismatches.length) {
    toast.error(
      "Fix type mismatches before continuing."
    );
    return;
  }

  const errors: string[] = [];

  const groupedInvoices =
    invoiceData.reduce(
      (acc: any, row: any) => {

        const invoiceId =
          row["Invoice Number"] ||
          row.invoiceNumber ||
          "UNKNOWN";

        if (!acc[invoiceId]) {
          acc[invoiceId] = [];
        }

        acc[invoiceId].push(row);

        return acc;

      },
      {}
    );

  // ------------------------
  // Save Raw Upload
  // ------------------------

  for (
    const [invoiceId, rows]
    of Object.entries(groupedInvoices)
  ) {

    try {

      await saveRawInvoice({
        invoiceId,
        customerId: "customer-id",
        carrierId: "carrier-id",
        fileName: "uploaded-file.csv",
        rawData: rows,
      });

    } catch (err) {

      console.error(
        "RAW SAVE FAILED",
        invoiceId,
        err
      );

      errors.push(
        `Raw Upload Failed (${invoiceId})`
      );
    }
  }

  // ------------------------
  // Build Alias Payload
  // ------------------------

  const mappings =
    Object.entries(mapping).map(
      ([invoiceColumn, masterColumn]) => ({
        aliasName: invoiceColumn,
        labelName: masterColumn,
      })
    );

  // ------------------------
  // Save Aliases
  // ------------------------

  try {

    console.log(
      "BEFORE SAVE ALIAS"
    );

    const aliasResponse =
      await saveAliases({
        carrierName: "DHL",
        mappings,
      });

    console.log(
      "AFTER SAVE ALIAS",
      aliasResponse
    );

  } catch (err) {

    console.error(
      "SAVE ALIAS FAILED",
      err
    );

    errors.push(
      "Alias Save Failed"
    );
  }

  // ------------------------
  // Build Mapped Data
  // ------------------------

  const mappedInvoices =
    editableInvoiceData.map(
      (row) => {

        const transformed:
          Record<string, any> = {};

        Object.entries(mapping)
          .forEach(
            ([invoiceColumn,
              masterColumn]) => {

              transformed[
                masterColumn
              ] =
                row[invoiceColumn];
            }
          );

        return transformed;
      }
    );

  // ------------------------
  // Save Mapped Invoice
  // ------------------------

  try {

    await saveMappedInvoice({
      customerId:
        "customer-id",

      carrierId:
        "carrier-id",

      invoices:
        mappedInvoices,
    });

  } catch (err) {

    console.error(
      "SAVE MAPPED FAILED",
      err
    );

    errors.push(
      "Mapped Invoice Save Failed"
    );
  }

  // ------------------------
  // Show Errors
  // ------------------------

  if (errors.length) {

    toast.error(
      errors.join(" | ")
    );

  } else {

    toast.success(
      "Upload Completed"
    );
  }

  // ------------------------
  // ALWAYS CONTINUE
  // ------------------------

  onNext(mapping);
}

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
          <Button
            size="sm"
            variant="outline"
            onClick={handleFixAllTypes}
          >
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
                {/* ── THIS IS WHERE CMDK DROPDOWN GOES ── */}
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

                      {/* ── CMDK INLINE DROPDOWN — replaces the old <Select> ── */}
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
                        {mappedRule &&
                          mappedRule.dataType !== invoiceField.dataType && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleConvertType(
                                  invoiceField.columnName,
                                  mappedRule.dataType
                                )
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
        >
          Continue Audit →
        </Button>
      </div>

      {/* Add new field modal — separate from dropdown */}
      <AddFieldModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        invoiceField={addTargetField}
        onAdd={handleAddNew}
      />
    </div>
  );
}