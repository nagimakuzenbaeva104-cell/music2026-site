import { ArrowRight, Sparkles } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[800px] -translate-x-1/2 rounded-full bg-brand-600/20 blur-[120px]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-16 sm:px-6 md:pt-24 lg:grid-cols-2">
        <div>
          <Badge tone="brand">
            <Sparkles className="h-3 w-3" /> Early-access MVP
          </Badge>
          <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Turn long videos into <span className="text-gradient">scroll‑stopping shorts</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-zinc-400">
            ClipMaster AI is being built for YouTube, TikTok and Instagram creators: upload once, pick a format and caption style,
            and get vertical clips ready to post.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/dashboard/upload" size="lg">
              Upload a video <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/dashboard" size="lg" variant="secondary">
              Explore the dashboard
            </ButtonLink>
          </div>
          <p className="mt-4 text-xs text-zinc-500">
            This preview runs entirely in your browser. AI clipping is in development — nothing is uploaded or processed yet.
          </p>
        </div>
        <HeroMockup />
      </div>
    </section>
  );
}

function HeroMockup() {
  return (
    <div className="relative mx-auto w-full max-w-lg" aria-hidden>
      <div className="rounded-2xl border border-ink-700 bg-ink-900 p-3 shadow-2xl shadow-brand-900/30">
        <div className="flex items-center gap-1.5 px-1 pb-3">
          <span className="h-2.5 w-2.5 rounded-full bg-ink-600" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink-600" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink-600" />
        </div>
        <div className="grid grid-cols-[1fr_auto] gap-3">
          <div className="aspect-video rounded-lg bg-gradient-to-br from-ink-700 to-ink-800" />
          <div className="flex gap-2">
            {[0, 1].map((i) => (
              <div key={i} className="relative w-16 rounded-lg bg-gradient-to-b from-brand-600/40 to-accent-500/30 sm:w-20">
                <span className="absolute inset-x-1 bottom-3 rounded bg-black/50 py-0.5 text-center text-[8px] font-bold uppercase text-white">
                  Clip {i + 1}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-3 space-y-1.5 rounded-lg bg-ink-850 p-3">
          {[80, 55, 70].map((w, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="h-2 w-10 rounded bg-ink-700" />
              <span className="h-2 rounded bg-gradient-to-r from-brand-500/70 to-accent-500/70" style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
