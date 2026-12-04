import { Captions, Crop, FolderKanban, Scissors, Sparkles, UploadCloud } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

const features = [
  { icon: Sparkles, title: "AI Shorts Generator", text: "Find the strongest moments in a long video and cut them into short clips.", status: "In development" },
  { icon: Crop, title: "Smart reframing", text: "Export 9:16, 1:1, 4:5 or 16:9 for every platform from one source.", status: "In development" },
  { icon: Captions, title: "Animated subtitles", text: "Choose bold, minimal, karaoke or neon caption styles.", status: "In development" },
  { icon: UploadCloud, title: "Drag-and-drop upload", text: "Drop MP4, MOV or WEBM files and preview them instantly.", status: "Available in preview" },
  { icon: Scissors, title: "Timeline editor", text: "Trim, split and arrange clips on a simple timeline.", status: "UI preview" },
  { icon: FolderKanban, title: "Project workspace", text: "Keep every video, draft and export organised in one place.", status: "Available in preview" },
];

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Everything a short-form workflow needs</h2>
        <p className="mt-4 text-zinc-400">
          We label every feature honestly — what you can try today and what is still being built.
        </p>
      </div>
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ icon: Icon, title, text, status }) => (
          <div key={title} className="group rounded-2xl border border-ink-700 bg-ink-900/60 p-6 transition hover:border-brand-500/40">
            <div className="flex items-center justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500/20 to-accent-500/20 text-brand-400">
                <Icon className="h-5 w-5" />
              </span>
              <Badge tone={status === "In development" ? "amber" : "green"}>{status}</Badge>
            </div>
            <h3 className="mt-5 font-semibold text-white">{title}</h3>
            <p className="mt-2 text-sm text-zinc-400">{text}</p>
          </div>
        ))}
      </div>

      <div id="how-it-works" className="mt-20 scroll-mt-20 grid gap-6 md:grid-cols-3">
        {[
          ["01", "Upload", "Drop a long video from your camera, podcast or stream."],
          ["02", "Configure", "Pick the aspect ratio, number of clips and subtitle style."],
          ["03", "Publish", "Review clips, tweak them in the editor and export."],
        ].map(([n, t, d]) => (
          <div key={n} className="rounded-2xl border border-ink-700 p-6">
            <span className="font-mono text-sm text-gradient">{n}</span>
            <h3 className="mt-2 text-lg font-semibold text-white">{t}</h3>
            <p className="mt-1 text-sm text-zinc-400">{d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
