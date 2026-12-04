"use client";

import { cn, formatDuration } from "@/lib/utils";

export interface Segment {
  id: string;
  start: number;
  end: number;
}

export function Timeline({
  duration,
  segments,
  playhead,
  selectedId,
  onSeek,
  onSelect,
}: {
  duration: number;
  segments: Segment[];
  playhead: number;
  selectedId: string | null;
  onSeek: (t: number) => void;
  onSelect: (id: string) => void;
}) {
  const pct = (t: number) => `${(t / duration) * 100}%`;
  const ticks = Array.from({ length: 6 }, (_, i) => (duration / 5) * i);

  return (
    <div className="select-none">
      <div className="relative mb-1 h-4 text-[10px] text-zinc-500">
        {ticks.map((t, i) => (
          <span key={i} className="absolute -translate-x-1/2 font-mono first:translate-x-0 last:-translate-x-full" style={{ left: pct(t) }}>
            {formatDuration(t)}
          </span>
        ))}
      </div>
      <div className="relative h-16 rounded-lg border border-ink-700 bg-ink-850">
        {segments.map((s, i) => (
          <button
            key={s.id}
            onClick={() => onSelect(s.id)}
            aria-pressed={selectedId === s.id}
            aria-label={`Clip ${i + 1}: ${formatDuration(s.start)} to ${formatDuration(s.end)}`}
            className={cn(
              "absolute inset-y-1.5 rounded-md border px-2 text-left text-xs transition",
              selectedId === s.id
                ? "border-brand-400 bg-gradient-to-r from-brand-600/60 to-accent-500/50 text-white"
                : "border-brand-500/30 bg-gradient-to-r from-brand-600/25 to-accent-500/20 text-zinc-300 hover:from-brand-600/40",
            )}
            style={{ left: `calc(${pct(s.start)} + 1px)`, width: `calc(${pct(s.end - s.start)} - 2px)` }}
          >
            <span className="block truncate">Clip {i + 1}</span>
          </button>
        ))}
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_white]" style={{ left: pct(playhead) }} />
      </div>
      <input
        type="range"
        min={0}
        max={duration}
        step={0.1}
        value={playhead}
        onChange={(e) => onSeek(Number(e.target.value))}
        aria-label="Playhead position"
        className="mt-3 w-full accent-brand-500"
      />
    </div>
  );
}
