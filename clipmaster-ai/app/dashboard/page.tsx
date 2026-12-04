"use client";

import { ArrowRight, Clapperboard, Clock, FolderKanban, HardDrive, Sparkles, UploadCloud } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { StatCard } from "@/components/dashboard/StatCard";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { DemoNotice } from "@/components/ui/DemoNotice";
import { useDemoStore } from "@/lib/store";
import { formatBytes, formatDate, formatDuration } from "@/lib/utils";

const quickActions = [
  { href: "/dashboard/upload", icon: UploadCloud, title: "Upload video", text: "MP4, MOV or WEBM" },
  { href: "/dashboard/shorts", icon: Sparkles, title: "AI Shorts", text: "Set up a shorts job" },
  { href: "/dashboard/editor", icon: Clapperboard, title: "Open editor", text: "Trim and split" },
];

export default function OverviewPage() {
  const { projects, jobs, settings } = useDemoStore();
  const totalSeconds = projects.reduce((sum, p) => sum + p.durationSec, 0);
  const totalBytes = projects.reduce((sum, p) => sum + p.sizeBytes, 0);
  const recent = [...projects].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-white">Welcome back, {settings.displayName}</h2>
        <p className="mt-1 text-sm text-zinc-400">Here&apos;s what&apos;s in your workspace.</p>
      </div>

      <DemoNotice>
        You&apos;re using the preview build. Figures below come from local demo data and your own uploads in this browser — not
        from real analytics.
      </DemoNotice>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Projects" value={String(projects.length)} hint={`${projects.filter((p) => !p.isDemo).length} added by you`} icon={FolderKanban} />
        <StatCard label="Footage" value={formatDuration(totalSeconds)} hint="Total length (min:sec)" icon={Clock} />
        <StatCard label="Shorts jobs" value={String(jobs.length)} hint="Demo queue, not processed" icon={Sparkles} />
        <StatCard label="Storage" value={formatBytes(totalBytes)} hint="Reported file sizes" icon={HardDrive} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {quickActions.map(({ href, icon: Icon, title, text }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-center gap-4 rounded-2xl border border-ink-700 bg-ink-900/80 p-5 transition hover:border-brand-500/40"
          >
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand-600 to-accent-500 text-white">
              <Icon className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <p className="font-medium text-white">{title}</p>
              <p className="text-sm text-zinc-400">{text}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-white" />
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader
          title="Recent projects"
          action={
            <ButtonLink href="/dashboard/projects" variant="ghost" size="sm">
              View all
            </ButtonLink>
          }
        />
        {recent.length === 0 ? (
          <EmptyState icon={FolderKanban} title="No projects yet" text="Upload a video to create your first project." action={<ButtonLink href="/dashboard/upload">Upload video</ButtonLink>} />
        ) : (
          <ul className="divide-y divide-ink-700">
            {recent.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3 py-3">
                <div className="h-10 w-16 shrink-0 rounded-md bg-gradient-to-br from-brand-600/40 to-accent-500/30" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-white">{p.title}</p>
                  <p className="text-xs text-zinc-500">
                    {p.platform} · {formatDuration(p.durationSec)} · {formatDate(p.createdAt)}
                  </p>
                </div>
                <StatusBadge status={p.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
