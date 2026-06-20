import { useState } from "react";

import InvoiceUpload from "@/components/upload/InvoiceUpload";
import ExtractedData from "@/components/audit/ExtractedData";
import ResultTable from "@/components/audit/ResultTable";
import { Toaster } from "sonner";
import { validateInvoices } from "@/utils/validator";

import rateRules from "@/data/rateRules.json";
import countryZones from "@/data/rules.json";
import surchargeRules from "@/data/surchargeRules.json";
import country from "@/data/countryZones.json";

import type { ValidationResult } from "@/utils/validator";

type Step = "upload" | "mapping" | "audit";

function App() {
  const [results, setResults] = useState<ValidationResult[]>([]);

  const [invoiceData, setInvoiceData] = useState<
    Record<string, unknown>[]
  >([]);

  const [resetKey, setResetKey] =
    useState<number>(0);

  const [step, setStep] =
    useState<Step>("upload");

  const handleValidate = () => {
    if (!invoiceData.length) {
      alert("Upload Invoice First");
      return;
    }

    setStep("mapping");
  };

  const handleClear = () => {
    setInvoiceData([]);
    setResults([]);

    setResetKey((prev) => prev + 1);

    setStep("upload");
  };

  return (
    <div className="mx-auto max-w-7xl p-6">

      {/* HEADER */}

      <div className="mb-8 text-center">

        <h1 className="text-4xl font-bold">
          TPM Invoice Audit Platform
        </h1>

        <p className="mt-3 text-slate-500">
          Automated auditing of DHL invoices,
          contract rates, zone mappings,
          and surcharge validation.
        </p>

      </div>

      {/* STEP 1 */}

      {step === "upload" && (
        <>
          <div className="mb-8">

            <InvoiceUpload
              key={`invoice-${resetKey}`}
              setInvoiceData={
                setInvoiceData
              }
              onContinue={handleValidate}
            />

          </div>

         
        </>
      )}

      {/* STEP 2 */}

      {step === "mapping" && (
        <ExtractedData
          invoiceData={invoiceData}
          rateRules={rateRules}
          countryZones={countryZones}
          surchargeRules={surchargeRules}
          country={country}
          onNext={(mapping) => {

            const auditResults =
              validateInvoices(
                invoiceData,
                mapping,
                rateRules,
                country
              );

            console.log(
              "Audit Results",
              auditResults
            );

            setResults(
              auditResults
            );

            setStep("audit");
          }}
        />
      )}

      {/* STEP 3 */}

      {step === "audit" && (
        <>
          <button
            className="mb-6 rounded-lg bg-slate-900 px-4 py-2 text-white"
            onClick={() =>
              setStep("upload")
            }
          >
            ← New Audit
          </button>

          <ResultTable
            results={results}
          />
        </>
      )}
      <Toaster />
    </div>
  );
}

export default App;