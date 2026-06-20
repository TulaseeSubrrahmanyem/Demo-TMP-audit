import { useEffect, useRef, useState } from "react";
import { Command, CommandInput, CommandList, CommandItem } from "cmdk";
import type { SchemaField } from "@/types/extractedData";

// Renders as a dropdown directly in the table row.
// cmdk virtualizes the list — only visible items are painted, not all of
// them at once — so this stays fast even with a few hundred rule fields.

interface InlineComboboxProps {
  invoiceField: SchemaField;
  customRules: SchemaField[];
  value: string;
  usedFields: string[];
  onChange: (val: string) => void;
  onAddNew: () => void;
}

export function InlineCombobox({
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
                  onSelect={() => {
                    onChange("");
                    setOpen(false);
                  }}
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
                      if (!isUsed) {
                        onChange(val);
                        setOpen(false);
                      }
                    }}
                    className={[
                      "px-3 py-2 text-sm flex items-center justify-between gap-2 cursor-pointer",
                      isSelected ? "bg-slate-900 text-white" : "",
                      isUsed ? "opacity-40 cursor-not-allowed" : "hover:bg-slate-50",
                    ].join(" ")}
                  >
                    <span className="font-mono truncate">{rule.columnName}</span>
                    <span className="flex items-center gap-1 shrink-0">
                      <span
                        className={[
                          "text-xs px-1.5 py-0.5 rounded",
                          isSelected
                            ? "bg-slate-700 text-slate-200"
                            : "bg-violet-100 text-violet-700",
                        ].join(" ")}
                      >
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
                onSelect={() => {
                  setOpen(false);
                  onAddNew();
                }}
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