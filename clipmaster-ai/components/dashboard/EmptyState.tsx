import type { LucideIcon } from "lucide-react";

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-ink-600 px-6 py-12 text-center">
      <Icon className="h-8 w-8 text-zinc-500" />
      <h3 className="mt-3 font-medium text-white">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-zinc-400">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
