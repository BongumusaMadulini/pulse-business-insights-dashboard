import { Menu } from "lucide-react";

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <header className="flex items-center justify-between border-b border-subtle bg-surface px-4 py-3 md:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="rounded-md p-2 text-muted hover:bg-elevated hover:text-primary md:hidden"
      >
        <Menu size={20} />
      </button>
      <span className="text-sm text-muted">Demo data</span>
    </header>
  );
}
