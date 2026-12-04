import { Clapperboard, FolderKanban, LayoutDashboard, Settings, Sparkles, UploadCloud } from "lucide-react";

export const dashboardNav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
  { href: "/dashboard/upload", label: "Upload", icon: UploadCloud },
  { href: "/dashboard/editor", label: "Editor", icon: Clapperboard },
  { href: "/dashboard/shorts", label: "AI Shorts", icon: Sparkles },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
] as const;
