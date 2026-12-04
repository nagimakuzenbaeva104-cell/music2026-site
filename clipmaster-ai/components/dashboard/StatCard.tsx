import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";

export function StatCard({ label, value, hint, icon: Icon }: { label: string; value: string; hint?: string; icon: LucideIcon }) {
  return (
    <Card className="flex items-start justify-between">
      <div>
        <p className="text-sm text-zinc-400">{label}</p>
        <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
        {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
      </div>
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500/20 to-accent-500/20 text-brand-400">
        <Icon className="h-5 w-5" />
      </span>
    </Card>
  );
}
