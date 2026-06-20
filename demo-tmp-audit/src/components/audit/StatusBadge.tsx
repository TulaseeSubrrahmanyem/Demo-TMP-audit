import { Badge } from "@/components/ui/badge";
import type { SchemaField } from "@/types/extractedData";

interface StatusBadgeProps {
  invoiceField: SchemaField;
  customRules: SchemaField[];
  mapping: Record<string, string>;
}

export function StatusBadge({ invoiceField, customRules, mapping }: StatusBadgeProps) {
  const selectedRule = customRules.find(
    (r) => r.columnName === mapping[invoiceField.columnName]
  );

  if (!selectedRule) {
    return (
      <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50">
        Not Mapped
      </Badge>
    );
  }

  if (selectedRule.dataType === invoiceField.dataType) {
    return (
      <Badge variant="outline" className="text-emerald-600 border-emerald-300 bg-emerald-50">
        ✓ Valid
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className="text-red-600 border-red-300 bg-red-50">
      Type Mismatch
    </Badge>
  );
}