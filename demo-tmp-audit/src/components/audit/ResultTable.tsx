import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AuditRow {
  trackingNumber: string;
  country: string;
  zone?: string;
  service?: string;
  weight?: string | number;
  expectedCharge: number | string;
  actualCharge: number | string;
  difference: number | string;
  status: "PASS" | string;
  reason?: string;
  invoiceNumber?: string;
}

interface ResultTableProps {
  results?: AuditRow[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmt(val: number | string | undefined) {
  return `$${Number(val ?? 0).toFixed(2)}`;
}

// ─── Detail View ──────────────────────────────────────────────────────────────

function DetailItem({ label, value, danger }: { label: string; value?: string | number; danger?: boolean }) {
  return (
    <div className="rounded-xl border border-border bg-muted/40 p-5 space-y-2">
      <span className="block text-xs text-muted-foreground font-medium uppercase tracking-wide">
        {label}
      </span>
      <p className={`text-xl font-semibold ${danger ? "text-red-600" : "text-card-foreground"}`}>
        {value ?? "N/A"}
      </p>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ResultTable({ results = [] }: ResultTableProps) {
  const [selectedInvoice, setSelectedInvoice] = useState<AuditRow | null>(null);

  const totalInvoices = results.length;
  const passedInvoices = results.filter((r) => r.status === "PASS").length;
  const failedInvoices = results.filter((r) => r.status !== "PASS").length;

  // ── Detail view ─────────────────────────────────────────────────────────────
  if (selectedInvoice) {
    return (
      <div className="rounded-2xl border border-border bg-card shadow-sm p-6 space-y-6">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSelectedInvoice(null)}
          className="gap-1"
        >
          ← Back to Results
        </Button>

        <h2 className="text-lg font-semibold text-card-foreground tracking-tight">
          Invoice Details
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <DetailItem label="Tracking Number" value={selectedInvoice.trackingNumber} />
          <DetailItem label="Country" value={selectedInvoice.country} />
          <DetailItem label="Zone" value={selectedInvoice.zone} />
          <DetailItem label="Weight" value={selectedInvoice.weight} />
          <DetailItem label="Expected Charge" value={fmt(selectedInvoice.expectedCharge)} />
          <DetailItem label="Actual Charge" value={fmt(selectedInvoice.actualCharge)} />
          <DetailItem label="Variance" value={fmt(selectedInvoice.difference)} danger />
          <DetailItem label="Status" value={selectedInvoice.status} />
          {selectedInvoice.reason && (
            <DetailItem label="Reason" value={selectedInvoice.reason} />
          )}
        </div>
      </div>
    );
  }

  // ── Main view ───────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="rounded-2xl shadow-sm">
          <CardContent className="pt-6 pb-5 px-6">
            <p className="text-3xl font-bold text-card-foreground">{totalInvoices}</p>
            <p className="text-sm text-muted-foreground mt-1">Total Invoices</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm border-l-4 border-l-emerald-500">
          <CardContent className="pt-6 pb-5 px-6">
            <p className="text-3xl font-bold text-emerald-600">{passedInvoices}</p>
            <p className="text-sm text-muted-foreground mt-1">Passed</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm border-l-4 border-l-red-500">
          <CardContent className="pt-6 pb-5 px-6">
            <p className="text-3xl font-bold text-red-600">{failedInvoices}</p>
            <p className="text-sm text-muted-foreground mt-1">Failed</p>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-card shadow-sm p-6 space-y-4">
        <h2 className="text-lg font-semibold text-card-foreground tracking-tight">
          Audit Results
        </h2>

        <div className="overflow-x-auto rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-900 hover:bg-slate-900">
                <TableHead className="text-white font-semibold">Tracking</TableHead>
                <TableHead className="text-white font-semibold">Country</TableHead>
                <TableHead className="text-white font-semibold">Service</TableHead>
                <TableHead className="text-white font-semibold">Expected</TableHead>
                <TableHead className="text-white font-semibold">Actual</TableHead>
                <TableHead className="text-white font-semibold">Difference</TableHead>
                <TableHead className="text-white font-semibold">Status</TableHead>
                <TableHead className="text-white font-semibold">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((row, index) => (
                <TableRow key={index} className="hover:bg-muted/40 transition-colors">
                  <TableCell className="font-mono text-sm">{row.trackingNumber}</TableCell>
                  <TableCell className="text-sm">{row.country}</TableCell>
                  <TableCell className="text-sm">{row.service}</TableCell>
                  <TableCell className="text-sm">{fmt(row.expectedCharge)}</TableCell>
                  <TableCell className="text-sm">{fmt(row.actualCharge)}</TableCell>
                  <TableCell className="text-sm font-medium">
                    <span className={Number(row.difference) !== 0 ? "text-red-600" : ""}>
                      {fmt(row.difference)}
                    </span>
                  </TableCell>
                  <TableCell>
                    {row.status === "PASS" ? (
                      <Badge
                        variant="outline"
                        className="text-emerald-700 border-emerald-300 bg-emerald-50 font-semibold"
                      >
                        PASS
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="text-red-700 border-red-300 bg-red-50 font-semibold"
                      >
                        {row.status}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      className="bg-slate-900 hover:bg-slate-700 text-white text-xs h-8"
                      onClick={() => setSelectedInvoice(row)}
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}

              {results.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-12 text-muted-foreground text-sm"
                  >
                    No audit results yet. Upload an invoice to get started.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}