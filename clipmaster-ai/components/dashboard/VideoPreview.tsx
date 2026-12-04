import { Film } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Plays a locally selected file when we have a session object URL,
 * otherwise shows a clearly labelled placeholder.
 */
export function VideoPreview({
  src,
  className,
  overlay,
  label = "Preview placeholder",
}: {
  src?: string;
  className?: string;
  overlay?: React.ReactNode;
  label?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden rounded-xl border border-ink-700 bg-ink-850", className)}>
      {src ? (
        <video src={src} controls playsInline className="h-full w-full bg-black object-contain" />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-ink-800 via-ink-850 to-brand-900/20 p-4 text-center">
          <Film className="h-8 w-8 text-zinc-500" />
          <p className="text-sm text-zinc-400">{label}</p>
        </div>
      )}
      {overlay && <div className="pointer-events-none absolute inset-x-0 bottom-[22%] flex justify-center px-3">{overlay}</div>}
    </div>
  );
}
