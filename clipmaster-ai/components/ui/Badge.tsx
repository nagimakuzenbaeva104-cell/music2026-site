import { cn } from "@/lib/utils";

type Tone = "neutral" | "brand" | "blue" | "green" | "amber";

const tones: Record<Tone, string> = {
  neutral: "border-ink-600 bg-ink-800 text-zinc-300",
  brand: "border-brand-500/30 bg-brand-500/10 text-brand-400",
  blue: "border-accent-500/30 bg-accent-500/10 text-accent-400",
  green: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  amber: "border-amber-500/30 bg-amber-500/10 text-amber-300",
};

export function Badge({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium", tones[tone], className)}>
      {children}
    </span>
  );
}
