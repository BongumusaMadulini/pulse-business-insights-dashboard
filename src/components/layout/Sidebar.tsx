import { NavLink } from "react-router-dom";
import { LayoutDashboard, Receipt, Lightbulb, FileText } from "lucide-react";

const items = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/transactions", label: "Transactions", icon: Receipt, end: false },
  { to: "/insights", label: "Insights", icon: Lightbulb, end: false },
  { to: "/reports", label: "Reports", icon: FileText, end: false },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Primary" className="flex flex-col gap-1 p-4">
      <span className="px-2 pb-4 text-lg font-semibold tracking-tight text-primary">
        Pulse
      </span>
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            [
              "flex items-center gap-3 rounded-lg border-l-2 px-3 py-2 text-sm transition-colors",
              isActive
                ? "border-accent bg-elevated font-semibold text-primary"
                : "border-transparent text-muted hover:bg-elevated hover:text-primary",
            ].join(" ")
          }
        >
          <Icon size={18} aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
