export interface InvoiceRow {
  [key: string]: string | number | null | undefined;
}

export interface CountryZone {
  countryCode: string;
  zone: string | number;
}

export interface RateRule {
  service: string;
  zone: string;
  LB?: number;
  weight?: number;
  rate: number;
}

export interface ValidationResult {
  invoiceNumber: string;
  trackingNumber: string;

  service: string;
  country: string;
  zone: string;
  weight: number;

  expectedCharge: number;
  actualCharge: number;
  difference: number;

  status: string;
  reason: string;

  rateBand: number | string;
  contractRate: number;
}

function getInvoiceValue(
  invoice: InvoiceRow,
  mapping: Record<string, string>,
  targetField: string
): string {
  const invoiceColumn = Object.keys(mapping).find(
    (key) => mapping[key] === targetField
  );

  if (!invoiceColumn) {
    return "";
  }

  return String(invoice[invoiceColumn] ?? "");
}

export function validateInvoices(
  invoices: InvoiceRow[],
  mapping: Record<string, string>,
  rateRules: RateRule[],
  countryZones: CountryZone[]
): ValidationResult[] {
  return invoices.map((invoice) => {
    const country = getInvoiceValue(
      invoice,
      mapping,
      "countryCode"
    );

    const service = getInvoiceValue(
      invoice,
      mapping,
      "service"
    );

    const trackingNumber = getInvoiceValue(
      invoice,
      mapping,
      "trackingNumber"
    );

    const weight = Number(
      getInvoiceValue(
        invoice,
        mapping,
        "weight"
      )
    );

    const actualCharge = Number(
      getInvoiceValue(
        invoice,
        mapping,
        "rate"
      )
    );

    console.log("========== INVOICE ==========");
    console.log("Country:", country);
    console.log("Weight:", weight);
    console.log("Service:", service);
    console.log("Actual Charge:", actualCharge);

    const zoneObj = countryZones.find(
      (c) =>
        c.countryCode
          ?.toUpperCase()
          .trim() ===
        country
          .toUpperCase()
          .trim()
    );

    if (!zoneObj) {
      return {
        invoiceNumber:
          String(
            invoice.InvoiceNumber ??
              invoice.InvoiceID ??
              "N/A"
          ),

        trackingNumber:
          trackingNumber || "N/A",

        service,
        country,
        zone: "-",
        weight,

        expectedCharge: 0,
        actualCharge,
        difference: 0,

        status: "ZONE NOT FOUND",
        reason: "Country Zone Missing",

        rateBand: "",
        contractRate: 0,
      };
    }

    const zone = `Zone ${zoneObj.zone}`;

    const rateObj = rateRules.find(
      (r) =>
        r.service === "CA TD Exp WW" &&
        r.zone === zone &&
        Number(
          r.LB ?? r.weight ?? 0
        ) >= weight
    );

    if (!rateObj) {
      return {
        invoiceNumber:
          String(
            invoice.InvoiceNumber ??
              invoice.InvoiceID ??
              "N/A"
          ),

        trackingNumber:
          trackingNumber || "N/A",

        service,
        country,
        zone,
        weight,

        expectedCharge: 0,
        actualCharge,
        difference: 0,

        status: "RATE NOT FOUND",
        reason: "Rate Missing",

        rateBand: "",
        contractRate: 0,
      };
    }

    const expectedCharge = Number(
      (
        Number(rateObj.rate) *
        weight
      ).toFixed(2)
    );

    const difference = Number(
      (
        actualCharge -
        expectedCharge
      ).toFixed(2)
    );

    const status =
      difference === 0
        ? "PASS"
        : "FAIL";

    const reason =
      difference === 0
        ? "Matched Contract Rate"
        : "Rate Mismatch";

    return {
      invoiceNumber:
        String(
          invoice.InvoiceNumber ??
            invoice.InvoiceID ??
            "N/A"
        ),

      trackingNumber:
        trackingNumber || "N/A",

      service,
      country,
      zone,
      weight,

      expectedCharge,
      actualCharge,
      difference,

      status,
      reason,

      rateBand:
        rateObj.LB ??
        rateObj.weight ??
        "",

      contractRate:
        Number(rateObj.rate),
    };
  });
}