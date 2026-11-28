import { Inbox } from "lucide-react";

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-card border border-dashed border-subtle p-10 text-center">
      <Inbox className="text-muted" size={28} aria-hidden="true" />
      <p className="text-sm font-medium text-primary">{title}</p>
      <p className="text-sm text-muted">{description}</p>
    </div>
  );
}
