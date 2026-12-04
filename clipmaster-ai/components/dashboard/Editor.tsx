"use client";

import { CheckCircle2, Download, FolderKanban, RotateCcw, Scissors, Trash2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { DemoNotice } from "@/components/ui/DemoNotice";
import { useDemoStore } from "@/lib/store";
import { formatDuration, uid } from "@/lib/utils";
import { EmptyState } from "./EmptyState";
import { ProjectSelect } from "./ProjectSelect";
import { StatusBadge } from "./StatusBadge";
import { type Segment, Timeline } from "./Timeline";

const FALLBACK_DURATION = 60;
const MIN_SEGMENT = 0.5;

export function Editor() {
  const { projects, previewUrls, updateProject, hydrated } = useDemoStore();
  const params = useSearchParams();
  const [projectId, setProjectId] = useState("");
  const project = projects.find((p) => p.id === projectId);
  const knownDuration = project && project.durationSec > 0;
  const duration = knownDuration ? project.durationSec : FALLBACK_DURATION;
  const src = project ? previewUrls[project.id] : undefined;

  const [segments, setSegments] = useState<Segment[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [playhead, setPlayhead] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!hydrated) return;
    const fromUrl = params.get("project");
    setProjectId(projects.some((p) => p.id === fromUrl) ? (fromUrl as string) : (projects[0]?.id ?? ""));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  // New project → fresh timeline.
  useEffect(() => {
    setSegments([{ id: uid(), start: 0, end: duration }]);
    setSelectedId(null);
    setPlayhead(0);
  }, [projectId, duration]);

  if (hydrated && projects.length === 0) {
    return <EmptyState icon={FolderKanban} title="No projects" text="Upload a video to start editing." action={<ButtonLink href="/dashboard/upload">Upload video</ButtonLink>} />;
  }

  const seek = (t: number) => {
    setPlayhead(t);
    if (videoRef.current) videoRef.current.currentTime = t;
  };

  const target = segments.find((s) => playhead > s.start + MIN_SEGMENT && playhead < s.end - MIN_SEGMENT);

  const split = () => {
    if (!target) return;
    if (project && (project.status === "draft" || project.status === "uploaded")) updateProject(project.id, { status: "editing" });
    setSegments((segs) =>
      segs.flatMap((s) => (s.id === target.id ? [{ id: uid(), start: s.start, end: playhead }, { id: uid(), start: playhead, end: s.end }] : [s])),
    );
  };

  const remove = () => {
    if (!selectedId || segments.length <= 1) return;
    setSegments((segs) => segs.filter((s) => s.id !== selectedId));
    setSelectedId(null);
  };

  const reset = () => {
    setSegments([{ id: uid(), start: 0, end: duration }]);
    setSelectedId(null);
  };

  const outputLength = segments.reduce((sum, s) => sum + (s.end - s.start), 0);

  return (
    <div className="space-y-6">
      <DemoNotice>
        The timeline edits a cut list in your browser so you can plan your edit. Rendering and export aren&apos;t available in this
        preview.
      </DemoNotice>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="editor-project" className="text-sm text-zinc-300">
            Project
          </label>
          <div className="mt-1.5">
            <ProjectSelect id="editor-project" projects={projects} value={projectId} onChange={setProjectId} />
          </div>
        </div>
        {project && <StatusBadge status={project.status} />}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_280px]">
        <Card className="p-3 sm:p-5">
          <div className="aspect-video overflow-hidden rounded-xl border border-ink-700 bg-black">
            {src ? (
              <video ref={videoRef} src={src} controls playsInline className="h-full w-full object-contain" onTimeUpdate={(e) => setPlayhead(e.currentTarget.currentTime)} />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-1 bg-gradient-to-br from-ink-800 to-brand-900/20 text-center">
                <p className="text-sm text-zinc-400">Preview placeholder</p>
                <p className="px-4 text-xs text-zinc-500">
                  {project?.isDemo ? "Demo projects have no video attached." : "Video files aren't stored — re-select it on Upload to preview here."}
                </p>
                <p className="mt-2 font-mono text-2xl text-white">{formatDuration(playhead)}</p>
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={split} disabled={!target} title="Split the clip under the playhead">
              <Scissors className="h-4 w-4" /> Split at playhead
            </Button>
            <Button variant="secondary" size="sm" onClick={remove} disabled={!selectedId || segments.length <= 1}>
              <Trash2 className="h-4 w-4" /> Delete selected
            </Button>
            <Button variant="ghost" size="sm" onClick={reset}>
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
            <span className="ml-auto font-mono text-xs text-zinc-400">
              {formatDuration(playhead)} / {formatDuration(duration)}
            </span>
          </div>

          <div className="mt-4">
            <Timeline duration={duration} segments={segments} playhead={Math.min(playhead, duration)} selectedId={selectedId} onSeek={seek} onSelect={setSelectedId} />
          </div>
          {!knownDuration && project && <p className="mt-2 text-xs text-amber-300/80">Length unknown for this file — showing a 1:00 placeholder timeline.</p>}
        </Card>

        <Card>
          <CardHeader title="Cut summary" />
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-zinc-400">Clips</dt>
              <dd className="text-white">{segments.length}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-400">Source length</dt>
              <dd className="text-white">{formatDuration(duration)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-400">Output length</dt>
              <dd className="text-white">{formatDuration(outputLength)}</dd>
            </div>
          </dl>
          <ol className="mt-4 max-h-48 space-y-1 overflow-auto text-xs">
            {segments.map((s, i) => (
              <li key={s.id}>
                <button
                  onClick={() => {
                    setSelectedId(s.id);
                    seek(s.start);
                  }}
                  className={`w-full rounded px-2 py-1 text-left font-mono ${selectedId === s.id ? "bg-brand-500/20 text-white" : "text-zinc-400 hover:bg-ink-800"}`}
                >
                  Clip {i + 1}: {formatDuration(s.start)} → {formatDuration(s.end)}
                </button>
              </li>
            ))}
          </ol>
          <div className="mt-5 space-y-2 border-t border-ink-700 pt-5">
            <Button
              variant="secondary"
              className="w-full"
              disabled={!project || project.status === "ready"}
              onClick={() => project && updateProject(project.id, { status: "ready" })}
            >
              <CheckCircle2 className="h-4 w-4" /> {project?.status === "ready" ? "Marked as ready" : "Mark as ready"}
            </Button>
            <Button className="w-full" disabled title="Export is not available in the preview">
              <Download className="h-4 w-4" /> Export (coming soon)
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
