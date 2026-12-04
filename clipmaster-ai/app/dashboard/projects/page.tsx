"use client";

import { Check, Clapperboard, FolderKanban, Pencil, Search, Sparkles, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useDemoStore } from "@/lib/store";
import type { Platform, Project } from "@/lib/types";
import { formatBytes, formatDate, formatDuration } from "@/lib/utils";

const platforms: Array<Platform | "All"> = ["All", "YouTube", "TikTok", "Instagram"];

export default function ProjectsPage() {
  const { projects, updateProject, deleteProject } = useDemoStore();
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState<Platform | "All">("All");

  const filtered = useMemo(
    () =>
      projects.filter(
        (p) => (platform === "All" || p.platform === platform) && p.title.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [projects, platform, query],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects"
            aria-label="Search projects"
            className="h-10 w-full rounded-lg border border-ink-600 bg-ink-850 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by platform">
          {platforms.map((p) => (
            <button
              key={p}
              onClick={() => setPlatform(p)}
              aria-pressed={platform === p}
              className={`rounded-full border px-3 py-1 text-sm transition ${
                platform === p ? "border-brand-500/60 bg-brand-500/15 text-white" : "border-ink-600 text-zinc-400 hover:text-white"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title={projects.length === 0 ? "No projects yet" : "No matching projects"}
          text={projects.length === 0 ? "Upload a video to get started." : "Try another search or platform filter."}
          action={projects.length === 0 ? <ButtonLink href="/dashboard/upload">Upload video</ButtonLink> : undefined}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <ProjectCard key={p.id} project={p} onRename={(title) => updateProject(p.id, { title })} onDelete={() => deleteProject(p.id)} />
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectCard({ project, onRename, onDelete }: { project: Project; onRename: (t: string) => void; onDelete: () => void }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(project.title);
  const [confirming, setConfirming] = useState(false);

  const save = () => {
    const t = title.trim();
    if (t) onRename(t);
    else setTitle(project.title);
    setEditing(false);
  };

  return (
    <div className="flex flex-col rounded-2xl border border-ink-700 bg-ink-900/80 p-4">
      <div className="relative aspect-video rounded-lg bg-gradient-to-br from-brand-600/30 via-ink-800 to-accent-500/20">
        <span className="absolute bottom-2 right-2 rounded bg-black/60 px-1.5 py-0.5 font-mono text-xs text-white">
          {project.durationSec > 0 ? formatDuration(project.durationSec) : "—"}
        </span>
        {project.isDemo && (
          <Badge className="absolute left-2 top-2" tone="neutral">
            Demo
          </Badge>
        )}
      </div>

      <div className="mt-4 flex items-start justify-between gap-2">
        {editing ? (
          <form
            className="flex flex-1 gap-1"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-label="Project title"
              className="h-8 min-w-0 flex-1 rounded-md border border-ink-600 bg-ink-850 px-2 text-sm text-white"
            />
            <button type="submit" className="rounded-md p-1.5 text-emerald-300 hover:bg-ink-800" aria-label="Save title">
              <Check className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="rounded-md p-1.5 text-zinc-400 hover:bg-ink-800"
              aria-label="Cancel rename"
              onClick={() => {
                setTitle(project.title);
                setEditing(false);
              }}
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <>
            <h3 className="line-clamp-2 font-medium text-white">{project.title}</h3>
            <button className="rounded-md p-1.5 text-zinc-500 hover:bg-ink-800 hover:text-white" onClick={() => setEditing(true)} aria-label="Rename project">
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      </div>
      <p className="mt-1 text-xs text-zinc-500">
        {project.platform} · {project.format} · {formatBytes(project.sizeBytes)} · {formatDate(project.createdAt)}
      </p>
      <div className="mt-3">
        <StatusBadge status={project.status} />
      </div>

      <div className="mt-4 flex flex-wrap gap-2 border-t border-ink-700 pt-4">
        <ButtonLink href={`/dashboard/editor?project=${project.id}`} variant="secondary" size="sm">
          <Clapperboard className="h-4 w-4" /> Edit
        </ButtonLink>
        <ButtonLink href={`/dashboard/shorts?project=${project.id}`} variant="secondary" size="sm">
          <Sparkles className="h-4 w-4" /> Shorts
        </ButtonLink>
        <div className="ml-auto">
          {confirming ? (
            <div className="flex gap-1">
              <Button variant="danger" size="sm" onClick={onDelete}>
                Delete
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => setConfirming(true)} aria-label={`Delete ${project.title}`}>
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
