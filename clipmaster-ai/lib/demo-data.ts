import type { Project, Settings, ShortFormat, SubtitleStyle } from "./types";

export const demoProjects: Project[] = [
  { id: "demo-1", title: "Morning Routine Vlog", platform: "YouTube", status: "ready", durationSec: 742, sizeBytes: 412_000_000, format: "MP4", createdAt: "2026-11-28T10:00:00Z", isDemo: true },
  { id: "demo-2", title: "Podcast Ep. 14 — Creator Economy", platform: "YouTube", status: "editing", durationSec: 3_480, sizeBytes: 1_840_000_000, format: "MOV", createdAt: "2026-11-25T15:30:00Z", isDemo: true },
  { id: "demo-3", title: "Street Food Tour Almaty", platform: "TikTok", status: "uploaded", durationSec: 296, sizeBytes: 188_000_000, format: "MP4", createdAt: "2026-11-21T09:10:00Z", isDemo: true },
  { id: "demo-4", title: "Studio Session Behind the Scenes", platform: "Instagram", status: "draft", durationSec: 158, sizeBytes: 96_000_000, format: "WEBM", createdAt: "2026-11-18T18:45:00Z", isDemo: true },
];

export const shortFormats: { value: ShortFormat; label: string; hint: string }[] = [
  { value: "9:16", label: "9:16 Vertical", hint: "TikTok, Reels, Shorts" },
  { value: "1:1", label: "1:1 Square", hint: "Feed posts" },
  { value: "4:5", label: "4:5 Portrait", hint: "Instagram feed" },
  { value: "16:9", label: "16:9 Landscape", hint: "YouTube, X" },
];

export const subtitleStyles: { value: SubtitleStyle; label: string; sample: string; className: string }[] = [
  { value: "bold-pop", label: "Bold Pop", sample: "THIS CHANGED EVERYTHING", className: "font-black uppercase text-white [text-shadow:0_3px_0_#000]" },
  { value: "minimal", label: "Minimal", sample: "This changed everything", className: "font-medium text-white bg-black/60 px-2 rounded" },
  { value: "karaoke", label: "Karaoke", sample: "This changed everything", className: "font-bold text-yellow-300 [text-shadow:0_2px_4px_#000]" },
  { value: "neon", label: "Neon", sample: "This changed everything", className: "font-bold text-fuchsia-300 [text-shadow:0_0_12px_#a855f7]" },
];

export const defaultSettings: Settings = {
  displayName: "Creator",
  defaultPlatform: "YouTube",
  defaultFormat: "9:16",
  defaultSubtitleStyle: "bold-pop",
  autoCaptions: true,
  emailNotifications: false,
};

export const ACCEPTED_FORMATS = {
  "video/mp4": "MP4",
  "video/quicktime": "MOV",
  "video/webm": "WEBM",
} as const;

export const ACCEPTED_EXTENSIONS = [".mp4", ".mov", ".webm"];
export const MAX_FILE_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB, enforced client-side only
