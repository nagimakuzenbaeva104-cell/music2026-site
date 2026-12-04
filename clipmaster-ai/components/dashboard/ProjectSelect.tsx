"use client";

import type { Project } from "@/lib/types";

export function ProjectSelect({
  projects,
  value,
  onChange,
  id = "project",
}: {
  projects: Project[];
  value: string;
  onChange: (id: string) => void;
  id?: string;
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-10 w-full rounded-lg border border-ink-600 bg-ink-850 px-3 text-sm text-white"
    >
      {projects.map((p) => (
        <option key={p.id} value={p.id}>
          {p.title}
          {p.isDemo ? " (demo)" : ""}
        </option>
      ))}
    </select>
  );
}
