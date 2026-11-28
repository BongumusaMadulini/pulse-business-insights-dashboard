import { useEffect, useRef, useState } from "react";
import { X, UploadCloud, CheckCircle2, AlertCircle } from "lucide-react";
import { parseTransactionsCsv, type CsvParseResult } from "../../lib/csv";
import { useTransactions } from "../../state/TransactionsContext";

type Stage = "idle" | "previewing" | "error";

export function UploadModal({ onClose }: { onClose: () => void }) {
  const { importTransactions } = useTransactions();
  const [stage, setStage] = useState<Stage>("idle");
  const [result, setResult] = useState<CsvParseResult | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panelRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  function handleFile(file: File) {
    file
      .text()
      .then((text) => {
        const parsed = parseTransactionsCsv(text);
        setResult(parsed);
        if (parsed.rows.length === 0) {
          setFileError("No valid rows could be imported. See errors below.");
          setStage("error");
        } else {
          setStage("previewing");
        }
      })
      .catch(() => {
        setResult(null);
        setFileError("Could not read this file. Please try again or choose a different file.");
        setStage("error");
      });
  }

  function confirmImport() {
    if (result) {
      importTransactions(result.rows);
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div ref={panelRef} tabIndex={-1} className="w-full max-w-lg rounded-card border border-subtle bg-surface p-6 outline-none" role="dialog" aria-modal="true" aria-labelledby="upload-title">
        <div className="flex items-center justify-between">
          <h2 id="upload-title" className="text-lg font-semibold text-primary">Import transactions</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-md p-1 text-muted hover:bg-elevated hover:text-primary">
            <X size={18} />
          </button>
        </div>

        {stage === "idle" && (
          <label className="mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-card border border-dashed border-subtle p-10 text-center hover:border-accent">
            <UploadCloud className="text-muted" size={28} />
            <span className="text-sm text-primary">Click to choose a CSV file</span>
            <span className="text-xs text-muted">Required columns: date, customer, category, description, amount, type, status</span>
            <input
              type="file"
              accept=".csv"
              className="sr-only"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
          </label>
        )}

        {stage === "previewing" && result && (
          <div className="mt-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm text-positive">
              <CheckCircle2 size={16} />
              {result.rows.length} of {result.totalRows} rows ready to import
            </div>
            {result.errors.length > 0 && (
              <ul className="max-h-32 overflow-y-auto rounded-md border border-subtle bg-elevated p-3 text-xs text-warning">
                {result.errors.map((e, i) => <li key={i}>{e.message}</li>)}
              </ul>
            )}
            <div className="max-h-48 overflow-y-auto rounded-md border border-subtle">
              <table className="min-w-full text-xs">
                <thead><tr className="text-muted"><th className="px-2 py-1 text-left">Date</th><th className="px-2 py-1 text-left">Customer</th><th className="px-2 py-1 text-right">Amount</th></tr></thead>
                <tbody>
                  {result.rows.slice(0, 5).map((r) => (
                    <tr key={r.id}><td className="px-2 py-1">{r.date}</td><td className="px-2 py-1">{r.customer}</td><td className="px-2 py-1 text-right">{r.amount}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={onClose} className="rounded-md border border-subtle px-4 py-2 text-sm text-muted hover:text-primary">Cancel</button>
              <button type="button" onClick={confirmImport} className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-app">Import {result.rows.length} rows</button>
            </div>
          </div>
        )}

        {stage === "error" && (
          <div className="mt-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm text-negative">
              <AlertCircle size={16} />
              {fileError}
            </div>
            <ul className="max-h-40 overflow-y-auto rounded-md border border-subtle bg-elevated p-3 text-xs text-warning">
              {result?.errors.map((e, i) => <li key={i}>{e.message}</li>)}
            </ul>
            <div className="flex justify-end">
              <button type="button" onClick={() => setStage("idle")} className="rounded-md border border-subtle px-4 py-2 text-sm text-muted hover:text-primary">Try another file</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
