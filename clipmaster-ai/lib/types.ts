export type ProjectStatus = "draft" | "uploaded" | "editing" | "ready";
export type Platform = "YouTube" | "TikTok" | "Instagram";

export interface Project {
  id: string;
  title: string;
  platform: Platform;
  status: ProjectStatus;
  durationSec: number;
  sizeBytes: number;
  format: "MP4" | "MOV" | "WEBM";
  createdAt: string;
  /** Demo projects ship with the app; user projects come from the upload page. */
  isDemo: boolean;
}

export type ShortFormat = "9:16" | "1:1" | "4:5" | "16:9";
export type SubtitleStyle = "bold-pop" | "minimal" | "karaoke" | "neon";

export type ShortJobStatus = "queued-demo";

export interface ShortJob {
  id: string;
  projectId: string;
  projectTitle: string;
  format: ShortFormat;
  subtitleStyle: SubtitleStyle;
  clipCount: number;
  maxLengthSec: number;
  status: ShortJobStatus;
  createdAt: string;
}

export interface Settings {
  displayName: string;
  defaultPlatform: Platform;
  defaultFormat: ShortFormat;
  defaultSubtitleStyle: SubtitleStyle;
  autoCaptions: boolean;
  emailNotifications: boolean;
}
