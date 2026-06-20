import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import type { DataType, SchemaField } from "@/types/extractedData";

interface AddFieldModalProps {
  open: boolean;
  onClose: () => void;
  invoiceField: SchemaField | null;
  onAdd: (name: string, type: DataType) => Promise<void>;
}

export function AddFieldModal({ open, onClose, invoiceField, onAdd }: AddFieldModalProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<DataType>(invoiceField?.dataType ?? "string");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName("");
      setType(invoiceField?.dataType ?? "string");
    }
  }, [open, invoiceField]);

  async function handleAdd() {
    if (!name.trim()) {
      toast.error("Enter a field name");
      return;
    }
    setSaving(true);
    try {
      await onAdd(name.trim(), type);
      onClose();
    } finally {
      setSaving(false);
    }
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
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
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