import { useState } from "react";
import { Menu, UploadCloud } from "lucide-react";
import { UploadModal } from "../import/UploadModal";
import { useTransactions } from "../../state/TransactionsContext";

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { isDemoData, resetToDemo } = useTransactions();
  const [showUpload, setShowUpload] = useState(false);

  return (
    <header className="flex items-center justify-between border-b border-subtle bg-surface px-4 py-3 md:px-6 print:hidden">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="rounded-md p-2 text-muted hover:bg-elevated hover:text-primary md:hidden"
      >
        <Menu size={20} />
      </button>
      <div className="flex items-center gap-4">
        {isDemoData && <span className="text-sm text-muted">Demo data</span>}
        {!isDemoData && (
          <button type="button" onClick={resetToDemo} className="text-sm text-muted hover:text-primary">
            Reset to demo data
          </button>
        )}
        <a href={`${import.meta.env.BASE_URL}sample-transactions.csv`} download className="text-sm text-muted hover:text-primary">
          Sample CSV
        </a>
        <button
          type="button"
          onClick={() => setShowUpload(true)}
          className="flex items-center gap-2 rounded-md border border-subtle px-3 py-1.5 text-sm text-primary hover:bg-elevated"
        >
          <UploadCloud size={16} />
          Import CSV
        </button>
      </div>
      {showUpload && <UploadModal onClose={() => setShowUpload(false)} />}
    </header>
  );
}
