// import { useRef, useState } from "react";
// import { Button } from "@/components/ui/button";

// import { readCsv } from "../../utils/readCsv";
// // ─── Types ────────────────────────────────────────────────────────────────────

// interface InvoiceUploadProps {
//   setInvoiceData: (data: Record<string, unknown>[]) => void;
// }

// // ─── Component ────────────────────────────────────────────────────────────────

// export default function InvoiceUpload({ setInvoiceData }: InvoiceUploadProps) {
//   const inputRef = useRef<HTMLInputElement>(null);
//   const [fileName, setFileName] = useState<string | null>(null);
//   const [isDragging, setIsDragging] = useState(false);

//   async function processFile(file: File) {
//     if (!file || !file.name.endsWith(".csv")) return;
//     setFileName(file.name);
//     const invoices = await readCsv(file);
//     console.log("Invoices:", invoices);
//     setInvoiceData(invoices);
//   }

//   async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
//     const file = e.target.files?.[0];
//     if (file) await processFile(file);
//   }

//   async function handleDrop(e: React.DragEvent<HTMLDivElement>) {
//     e.preventDefault();
//     setIsDragging(false);
//     const file = e.dataTransfer.files?.[0];
//     if (file) await processFile(file);
//   }

//   return (
//     <div className="rounded-2xl border border-border bg-card shadow-sm p-6 space-y-4">
//       {/* Header */}
//       <div className="space-y-1">
//         <h3 className="text-lg font-semibold text-card-foreground tracking-tight">
//           Upload DHL Invoice CSV
//         </h3>
//         <p className="text-sm text-muted-foreground">
//           Upload invoice files for automated audit validation and contract checking.
//         </p>
//       </div>

//       {/* Drop zone */}
//       <div
//         onClick={() => inputRef.current?.click()}
//         onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
//         onDragLeave={() => setIsDragging(false)}
//         onDrop={handleDrop}
//         className={[
//           "flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed",
//           "cursor-pointer transition-colors py-10 px-6 select-none",
//           isDragging
//             ? "border-primary bg-primary/5"
//             : "border-border hover:border-primary/50 hover:bg-muted/40",
//         ].join(" ")}
//       >
//         {/* Upload icon */}
//         <div className="rounded-full bg-muted p-3">
//           <svg
//             xmlns="http://www.w3.org/2000/svg"
//             className="h-6 w-6 text-muted-foreground"
//             fill="none"
//             viewBox="0 0 24 24"
//             stroke="currentColor"
//             strokeWidth={1.5}
//           >
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
//             />
//           </svg>
//         </div>

//         {fileName ? (
//           <div className="text-center space-y-1">
//             <p className="text-sm font-medium text-card-foreground">{fileName}</p>
//             <p className="text-xs text-muted-foreground">Click to replace</p>
//           </div>
//         ) : (
//           <div className="text-center space-y-1">
//             <p className="text-sm font-medium text-card-foreground">
//               Drag & drop your CSV here
//             </p>
//             <p className="text-xs text-muted-foreground">or click to browse files</p>
//           </div>
//         )}

//         <Button
//           variant="outline"
//           size="sm"
//           className="pointer-events-none text-xs"
//           tabIndex={-1}
//         >
//           Browse CSV
//         </Button>

//         {/* Hidden file input */}
//         <input
//           ref={inputRef}
//           type="file"
//           accept=".csv"
//           className="hidden"
//           onChange={handleUpload}
//         />
//       </div>

//       {/* File info pill */}
//       {fileName && (
//         <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
//           <svg
//             xmlns="http://www.w3.org/2000/svg"
//             className="h-4 w-4 shrink-0"
//             fill="none"
//             viewBox="0 0 24 24"
//             stroke="currentColor"
//             strokeWidth={2}
//           >
//             <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
//           </svg>
//           <span className="font-medium truncate">{fileName}</span>
//           <span className="ml-auto text-emerald-500">Loaded</span>
//         </div>
//       )}
//     </div>
//   );
// }


import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { readCsv } from "../../utils/readCsv";

interface InvoiceUploadProps {
  setInvoiceData: (
    data: Record<string, unknown>[]
  ) => void;

  onContinue: () => void;
}

interface UploadError {
  fileName: string;
  message: string;
}

export default function InvoiceUpload({
  setInvoiceData,
  onContinue,
}: InvoiceUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<UploadError[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const MAX_SIZE_MB = 250;

  async function processFiles(uploadedFiles: FileList | File[]) {
    const validFiles: File[] = [];
    const newErrors: UploadError[] = [];
    const allInvoices: Record<string, unknown>[] = [];

    for (const file of Array.from(uploadedFiles)) {
      if (!file.name.toLowerCase().endsWith(".csv")) {
        newErrors.push({
          fileName: file.name,
          message: "Only CSV files are supported",
        });
        continue;
      }

      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        newErrors.push({
          fileName: file.name,
          message: `File exceeds ${MAX_SIZE_MB} MB limit`,
        });
        continue;
      }

      try {
        const invoices = await readCsv(file);

        allInvoices.push(...invoices);
        validFiles.push(file);
      } catch {
        newErrors.push({
          fileName: file.name,
          message: "Failed to read CSV",
        });
      }
    }

    setFiles((prev) => [...prev, ...validFiles]);
    setErrors(newErrors);

    if (allInvoices.length) {
      setInvoiceData(allInvoices);
    }
  }

  async function handleUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    if (e.target.files) {
      await processFiles(e.target.files);
    }
  }

  async function handleDrop(
    e: React.DragEvent<HTMLDivElement>
  ) {
    e.preventDefault();

    setIsDragging(false);

    if (e.dataTransfer.files) {
      await processFiles(e.dataTransfer.files);
    }
  }

  function removeFile(index: number) {
    setFiles((prev) =>
      prev.filter((_, i) => i !== index)
    );
  }

  return (
    <div className="rounded-xl border bg-white shadow-sm p-6 space-y-6">
     {/* Filters */}

<div className="grid grid-cols-1 md:grid-cols-3 gap-4">

  <div>
    <label className="mb-2 block text-sm font-medium">
      Select Intake Type
      <span className="text-red-500"> *</span>
    </label>

    <select
      className="w-full rounded-md border px-3 py-2 bg-white"
    >
      <option>
        File Upload (CSV or PDF)
      </option>
      <option>
        Email Intake
      </option>
      <option>
        API Intake
      </option>
    </select>
  </div>

  <div>
    <label className="mb-2 block text-sm font-medium">
      Select Carrier
      <span className="text-red-500"> *</span>
    </label>

    <select
      className="w-full rounded-md border px-3 py-2 bg-white"
    >
      <option>All Carriers</option>
      <option>DHL</option>
      <option>FedEx</option>
      <option>UPS</option>
      <option>Purolator</option>
    </select>
  </div>

  <div>
    <label className="mb-2 block text-sm font-medium">
      Select Customer
      <span className="text-red-500"> *</span>
    </label>

    <select
      className="w-full rounded-md border px-3 py-2 bg-white"
    >
      <option>
        Acme Corporation
      </option>
    </select>
  </div>

</div>
      {/* Header */}

      <div>
        <h2 className="text-xl font-semibold">
          Upload Invoice
        </h2>

        <p className="text-sm text-muted-foreground mt-1">
          Upload invoice CSV files for automated audit,
          rate validation and surcharge checks.
        </p>
      </div>

      {/* Upload Area */}

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl transition-all cursor-pointer
          flex flex-col items-center justify-center py-14 px-6
          ${
            isDragging
              ? "border-blue-500 bg-blue-50"
              : "border-slate-300 hover:border-blue-400"
          }
        `}
      >
        <div className="mb-4">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-14 h-14 text-slate-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
            />
          </svg>
        </div>

        <h3 className="text-lg font-medium">
          Drag & Drop files here
        </h3>

        <p className="text-sm text-slate-500 mt-2">
          or
        </p>

        <Button
          variant="outline"
          className="mt-3 pointer-events-none"
        >
          Browse Files
        </Button>

        <p className="text-xs text-slate-400 mt-4">
          Supported format: CSV
        </p>

        <p className="text-xs text-slate-400">
          Maximum file size: {MAX_SIZE_MB} MB
        </p>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".csv"
          className="hidden"
          onChange={handleUpload}
        />
      </div>

      {/* Uploaded Files */}

      {files.length > 0 && (
        <div>
          <h3 className="font-medium mb-3">
            Uploaded Files ({files.length})
          </h3>

          <div className="max-h-60 overflow-y-auto border rounded-lg">
            {files.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="flex items-center justify-between px-4 py-3 border-b last:border-b-0"
              >
                <div className="flex items-center gap-3">
                  <div className="text-xl">
                    📄
                  </div>

                  <div>
                    <p className="font-medium text-sm">
                      {file.name}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {(
                        file.size /
                        1024 /
                        1024
                      ).toFixed(2)}{" "}
                      MB
                    </p>
                  </div>
                </div>

                <button
                  onClick={() =>
                    removeFile(index)
                  }
                  className="text-red-500 hover:text-red-700 text-lg"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Errors */}

      {errors.length > 0 && (
        <div className="border border-red-200 bg-red-50 rounded-lg p-4">
          <h3 className="font-semibold text-red-700 mb-3">
            Validation Errors
          </h3>

          <div className="space-y-2">
            {errors.map((error, index) => (
              <div
                key={index}
                className="text-sm"
              >
                <p className="font-medium text-red-700">
                  {error.fileName}
                </p>

                <p className="text-red-600">
                  {error.message}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
       <div className="flex items-center gap-3 border-t pt-4">

        <Button
          variant="outline"
          className="h-10 px-6"
        >
          Cancel
        </Button>

       <Button
          disabled={files.length === 0}
          className="h-10 px-6 bg-black text-white hover:bg-black/90"
          onClick={onContinue}
        >
          Save & Continue
        </Button>

      </div>
    </div>
  );
}