export type AuditStatus = "PASS" | "FAIL";

export interface AuditResult {
  trackingNumber: string;
  country: string;
  service: string;
  zone: string;
  weight: number;
  expectedCharge: number;
  actualCharge: number;
  difference: number;
  status: AuditStatus;
  reason?: string;
}