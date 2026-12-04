import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

/** Honest banner shown wherever a feature is UI-only in this MVP. */
export function DemoNotice({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 text-sm text-amber-200/90", className)} role="note">
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}
