"use client";

import { CheckCircle2, Clapperboard, Sparkles } from "lucide-react";
import { useState } from "react";
import { VideoPreview } from "@/components/dashboard/VideoPreview";
import { type SelectedVideo, VideoUploader } from "@/components/dashboard/VideoUploader";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { DemoNotice } from "@/components/ui/DemoNotice";
import { useDemoStore } from "@/lib/store";
import type { Platform, Project } from "@/lib/types";

const platforms: Platform[] = ["YouTube", "TikTok", "Instagram"];

export default function UploadPage() {
  const { addProject, setPreviewUrl, settings } = useDemoStore();
  const [video, setVideo] = useState<SelectedVideo | null>(null);
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState<Platform>(settings.defaultPlatform);
  const [created, setCreated] = useState<Project | null>(null);

  const select = (v: SelectedVideo) => {
    setVideo(v);
    setCreated(null);
    setTitle(v.file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
  };

  const clear = () => {
    // Only revoke if the URL was never attached to a project.
    if (video && !created) URL.revokeObjectURL(video.url);
    setVideo(null);
    setTitle("");
  };

  const save = () => {
    if (!video) return;
    const project = addProject({
      title: title.trim() || video.file.name,
      platform,
      status: "uploaded",
      durationSec: video.durationSec,
      sizeBytes: video.file.size,
      format: video.format,
    });
    setPreviewUrl(project.id, video.url);
    setCreated(project);
  };

  return (
    <div className="space-y-6">
      <DemoNotice>
        Your file stays on your device. It is <strong>not</strong> sent to any server — the preview plays straight from your
        browser and disappears when you reload the page. Project details (name, size, length) are saved locally.
      </DemoNotice>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          <VideoUploader selected={video} onSelect={select} onClear={clear} />
          {video && (
            <VideoPreview
              src={video.playable ? video.url : undefined}
              label="Your browser can't play this file's codec, but it can still be added as a project."
              className="aspect-video"
            />
          )}
        </div>

        <Card>
          <CardHeader title="Project details" description="Name the project and choose the main platform." />
          {created ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200" role="status">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  <strong>{created.title}</strong> was added to your projects.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <ButtonLink href={`/dashboard/shorts?project=${created.id}`} className="flex-1">
                  <Sparkles className="h-4 w-4" /> Create shorts
                </ButtonLink>
                <ButtonLink href={`/dashboard/editor?project=${created.id}`} variant="secondary" className="flex-1">
                  <Clapperboard className="h-4 w-4" /> Open editor
                </ButtonLink>
              </div>
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => {
                  setVideo(null);
                  setCreated(null);
                  setTitle("");
                }}
              >
                Add another video
              </Button>
            </div>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                save();
              }}
            >
              <div>
                <label htmlFor="title" className="text-sm text-zinc-300">
                  Title
                </label>
                <input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={!video}
                  placeholder="Select a video first"
                  className="mt-1.5 h-10 w-full rounded-lg border border-ink-600 bg-ink-850 px-3 text-sm text-white placeholder:text-zinc-500 disabled:opacity-50"
                />
              </div>
              <fieldset>
                <legend className="text-sm text-zinc-300">Platform</legend>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {platforms.map((p) => (
                    <button
                      type="button"
                      key={p}
                      onClick={() => setPlatform(p)}
                      aria-pressed={platform === p}
                      className={`rounded-lg border py-2 text-sm transition ${
                        platform === p ? "border-brand-500/60 bg-brand-500/15 text-white" : "border-ink-600 text-zinc-400 hover:text-white"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </fieldset>
              <Button type="submit" className="w-full" disabled={!video}>
                Add to projects
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
