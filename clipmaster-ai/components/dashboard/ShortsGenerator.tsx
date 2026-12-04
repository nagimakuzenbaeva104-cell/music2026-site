"use client";

import { CircleDashed, FolderKanban, Sparkles, Trash2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { DemoNotice } from "@/components/ui/DemoNotice";
import { shortFormats, subtitleStyles } from "@/lib/demo-data";
import { useDemoStore } from "@/lib/store";
import type { ShortFormat, SubtitleStyle } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";
import { EmptyState } from "./EmptyState";
import { ProjectSelect } from "./ProjectSelect";
import { VideoPreview } from "./VideoPreview";

const aspectClass: Record<ShortFormat, string> = {
  "9:16": "aspect-[9/16] max-w-[280px]",
  "1:1": "aspect-square max-w-[360px]",
  "4:5": "aspect-[4/5] max-w-[320px]",
  "16:9": "aspect-video max-w-full",
};

const plannedPipeline = ["Transcribe speech", "Detect highlight moments", "Reframe to selected format", "Burn in subtitles", "Render clips"];

const lengths = [15, 30, 60, 90];

export function ShortsGenerator() {
  const { projects, jobs, settings, previewUrls, addJob, clearJobs, hydrated } = useDemoStore();
  const params = useSearchParams();
  const [projectId, setProjectId] = useState("");
  const [format, setFormat] = useState<ShortFormat>(settings.defaultFormat);
  const [subtitle, setSubtitle] = useState<SubtitleStyle>(settings.defaultSubtitleStyle);
  const [clipCount, setClipCount] = useState(3);
  const [maxLength, setMaxLength] = useState(30);
  const [justQueued, setJustQueued] = useState(false);

  // Pick initial project from ?project= once local data is loaded, and apply saved defaults.
  useEffect(() => {
    if (!hydrated) return;
    const fromUrl = params.get("project");
    setProjectId(projects.some((p) => p.id === fromUrl) ? (fromUrl as string) : (projects[0]?.id ?? ""));
    setFormat(settings.defaultFormat);
    setSubtitle(settings.defaultSubtitleStyle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  if (hydrated && projects.length === 0) {
    return <EmptyState icon={FolderKanban} title="No projects" text="Upload a video first, then come back to set up shorts." action={<ButtonLink href="/dashboard/upload">Upload video</ButtonLink>} />;
  }

  const project = projects.find((p) => p.id === projectId);
  const style = subtitleStyles.find((s) => s.value === subtitle)!;

  const queue = () => {
    if (!project) return;
    addJob({ projectId: project.id, projectTitle: project.title, format, subtitleStyle: subtitle, clipCount, maxLengthSec: maxLength });
    setJustQueued(true);
    setTimeout(() => setJustQueued(false), 2500);
  };

  return (
    <div className="space-y-6">
      <DemoNotice>
        <strong>Demo mode.</strong> The AI clipping engine is not connected yet. You can configure a job and add it to a local demo
        queue, but no video is analysed, cut or rendered.
      </DemoNotice>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <Card className="flex flex-col items-center justify-center bg-ink-900/60">
          <VideoPreview
            src={project ? previewUrls[project.id] : undefined}
            label={project?.isDemo ? "Demo project — no video file attached" : "Preview placeholder — re-select the file on Upload to play it"}
            className={cn("w-full transition-all", aspectClass[format])}
            overlay={<span className={cn("text-center text-base sm:text-lg", style.className)}>{style.sample}</span>}
          />
          <p className="mt-3 text-xs text-zinc-500">
            Layout preview · {format} · {style.label} subtitles (sample text)
          </p>
        </Card>

        <Card>
          <CardHeader title="Generate shorts" description="Choose a source video and how your clips should look." />
          <div className="space-y-5">
            <div>
              <label htmlFor="project" className="text-sm text-zinc-300">
                Source project
              </label>
              <div className="mt-1.5">
                <ProjectSelect projects={projects} value={projectId} onChange={setProjectId} />
              </div>
            </div>

            <fieldset>
              <legend className="text-sm text-zinc-300">Format</legend>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {shortFormats.map((f) => (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => setFormat(f.value)}
                    aria-pressed={format === f.value}
                    className={cn(
                      "rounded-lg border p-3 text-left transition",
                      format === f.value ? "border-brand-500/60 bg-brand-500/10" : "border-ink-600 hover:border-ink-600 hover:bg-ink-800",
                    )}
                  >
                    <p className="text-sm font-medium text-white">{f.label}</p>
                    <p className="text-xs text-zinc-500">{f.hint}</p>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm text-zinc-300">Subtitle style</legend>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {subtitleStyles.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setSubtitle(s.value)}
                    aria-pressed={subtitle === s.value}
                    className={cn(
                      "flex h-16 flex-col items-center justify-center gap-1 rounded-lg border bg-ink-850 transition",
                      subtitle === s.value ? "border-brand-500/60 ring-1 ring-brand-500/40" : "border-ink-600 hover:bg-ink-800",
                    )}
                  >
                    <span className={cn("text-xs", s.className)}>Aa Bb</span>
                    <span className="text-xs text-zinc-400">{s.label}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="clips" className="text-sm text-zinc-300">
                  Number of clips: <span className="text-white">{clipCount}</span>
                </label>
                <input id="clips" type="range" min={1} max={10} value={clipCount} onChange={(e) => setClipCount(Number(e.target.value))} className="mt-3 w-full accent-brand-500" />
              </div>
              <div>
                <label htmlFor="length" className="text-sm text-zinc-300">
                  Max length
                </label>
                <select id="length" value={maxLength} onChange={(e) => setMaxLength(Number(e.target.value))} className="mt-1.5 h-10 w-full rounded-lg border border-ink-600 bg-ink-850 px-3 text-sm text-white">
                  {lengths.map((l) => (
                    <option key={l} value={l}>
                      {l} seconds
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Button className="w-full" size="lg" onClick={queue} disabled={!project}>
              <Sparkles className="h-4 w-4" /> {justQueued ? "Added to demo queue" : "Add to demo queue"}
            </Button>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Demo queue"
          description="Saved locally. Jobs stay in “Not processed” until the AI engine is connected."
          action={
            jobs.length > 0 && (
              <Button variant="ghost" size="sm" onClick={clearJobs}>
                <Trash2 className="h-4 w-4" /> Clear
              </Button>
            )
          }
        />
        {jobs.length === 0 ? (
          <p className="text-sm text-zinc-500">No jobs yet. Configure a job above and add it to the queue.</p>
        ) : (
          <ul className="space-y-3">
            {jobs.map((job) => (
              <li key={job.id} className="rounded-xl border border-ink-700 bg-ink-850 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-white">{job.projectTitle}</p>
                    <p className="text-xs text-zinc-500">
                      {job.clipCount} clips · ≤{job.maxLengthSec}s · {job.format} · {subtitleStyles.find((s) => s.value === job.subtitleStyle)?.label} ·{" "}
                      {formatDate(job.createdAt)}
                    </p>
                  </div>
                  <Badge tone="amber">Demo · not processed</Badge>
                </div>
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer text-zinc-400 hover:text-white">Planned pipeline</summary>
                  <ol className="mt-2 space-y-1.5">
                    {plannedPipeline.map((step) => (
                      <li key={step} className="flex items-center gap-2 text-zinc-400">
                        <CircleDashed className="h-4 w-4 text-zinc-600" /> {step}
                        <span className="text-xs text-zinc-600">— not started</span>
                      </li>
                    ))}
                  </ol>
                </details>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
