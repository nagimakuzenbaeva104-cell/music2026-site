"use client";

import { AlertCircle, FileVideo, UploadCloud, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ACCEPTED_EXTENSIONS, ACCEPTED_FORMATS, MAX_FILE_BYTES } from "@/lib/demo-data";
import type { Project } from "@/lib/types";
import { cn, formatBytes, formatDuration } from "@/lib/utils";

export interface SelectedVideo {
  file: File;
  url: string;
  format: Project["format"];
  durationSec: number;
  /** false when the browser cannot decode the file (common for some MOV codecs). */
  playable: boolean;
}

function detectFormat(file: File): Project["format"] | null {
  const byMime = ACCEPTED_FORMATS[file.type as keyof typeof ACCEPTED_FORMATS];
  if (byMime) return byMime;
  const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  if (ext === ".mp4") return "MP4";
  if (ext === ".mov") return "MOV";
  if (ext === ".webm") return "WEBM";
  return null;
}

function readDuration(url: string): Promise<number | null> {
  return new Promise((resolve) => {
    const v = document.createElement("video");
    v.preload = "metadata";
    const done = (value: number | null) => {
      v.removeAttribute("src");
      v.load();
      resolve(value);
    };
    v.onloadedmetadata = () => done(Number.isFinite(v.duration) ? v.duration : null);
    v.onerror = () => done(null);
    setTimeout(() => done(null), 8000);
    v.src = url;
  });
}

export function VideoUploader({ onSelect, selected, onClear }: { onSelect: (v: SelectedVideo) => void; selected: SelectedVideo | null; onClear: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);

  const handleFile = useCallback(
    async (file: File | undefined) => {
      setError(null);
      if (!file) return;
      const format = detectFormat(file);
      if (!format) {
        setError(`"${file.name}" isn't supported. Please choose an MP4, MOV or WEBM file.`);
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        setError(`This file is ${formatBytes(file.size)}. The limit is ${formatBytes(MAX_FILE_BYTES)}.`);
        return;
      }
      setReading(true);
      const url = URL.createObjectURL(file);
      const duration = await readDuration(url);
      setReading(false);
      onSelect({ file, url, format, durationSec: duration ?? 0, playable: duration !== null });
    },
    [onSelect],
  );

  // Reset the native input so the same file can be picked again after clearing.
  useEffect(() => {
    if (!selected && inputRef.current) inputRef.current.value = "";
  }, [selected]);

  if (selected) {
    return (
      <div className="flex items-center gap-4 rounded-2xl border border-ink-700 bg-ink-900/80 p-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-600 to-accent-500 text-white">
          <FileVideo className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-white">{selected.file.name}</p>
          <p className="text-sm text-zinc-400">
            {selected.format} · {formatBytes(selected.file.size)} · {selected.playable ? formatDuration(selected.durationSec) : "duration unknown"}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onClear} aria-label="Remove selected file">
          <X className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload a video: drop a file here or press Enter to browse"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files[0]);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-16 text-center transition",
          dragging ? "border-brand-400 bg-brand-500/10" : "border-ink-600 bg-ink-900/50 hover:border-brand-500/50 hover:bg-ink-900",
        )}
      >
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-600/30 to-accent-500/30 text-brand-400">
          <UploadCloud className="h-7 w-7" />
        </span>
        <p className="mt-4 font-medium text-white">{reading ? "Reading file…" : dragging ? "Drop to add your video" : "Drag and drop your video here"}</p>
        <p className="mt-1 text-sm text-zinc-400">or click to browse · MP4, MOV, WEBM · up to {formatBytes(MAX_FILE_BYTES)}</p>
        <div className="mt-4 flex gap-2">
          {["MP4", "MOV", "WEBM"].map((f) => (
            <span key={f} className="rounded-md border border-ink-600 px-2 py-0.5 font-mono text-xs text-zinc-400">
              {f}
            </span>
          ))}
        </div>
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          accept={[...Object.keys(ACCEPTED_FORMATS), ...ACCEPTED_EXTENSIONS].join(",")}
          onChange={(e) => handleFile(e.target.files?.[0])}
          tabIndex={-1}
        />
      </div>
      {error && (
        <p className="mt-3 flex items-center gap-2 text-sm text-red-300" role="alert">
          <AlertCircle className="h-4 w-4" /> {error}
        </p>
      )}
    </div>
  );
}
