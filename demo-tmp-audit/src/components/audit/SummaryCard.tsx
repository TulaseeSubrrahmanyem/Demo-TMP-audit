import { Card, CardContent } from "@/components/ui/card";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AuditRow {
  status: "PASS" | "FAIL" | string;
}

interface SummaryCardProps {
  results: AuditRow[];
}

// ─── Sub-component ────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string | number;
  colorClass?: string;
  borderClass?: string;
}

function StatCard({ label, value, colorClass = "text-card-foreground", borderClass = "" }: StatCardProps) {
  return (
    <Card className={`rounded-2xl shadow-sm ${borderClass}`}>
      <CardContent className="pt-6 pb-5 px-6 space-y-1">
        <p className="text-sm text-muted-foreground font-medium uppercase tracking-wide">
          {label}
        </p>
        <p className={`text-3xl font-bold ${colorClass}`}>{value}</p>
      </CardContent>
    </Card>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function SummaryCard({ results }: SummaryCardProps) {
  const total = results.length;
  const pass  = results.filter((r) => r.status === "PASS").length;
  const fail  = results.filter((r) => r.status === "FAIL").length;
  const accuracy = total === 0 ? "0.0" : ((pass / total) * 100).toFixed(1);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <StatCard
        label="Total"
        value={total}
      />
      <StatCard
        label="Pass"
        value={pass}
        colorClass="text-emerald-600"
        borderClass="border-l-4 border-l-emerald-500"
      />
      <StatCard
        label="Fail"
        value={fail}
        colorClass="text-red-600"
        borderClass="border-l-4 border-l-red-500"
      />
      <StatCard
        label="Accuracy"
        value={`${accuracy}%`}
        colorClass="text-blue-600"
        borderClass="border-l-4 border-l-blue-500"
      />
    </div>
  );
}