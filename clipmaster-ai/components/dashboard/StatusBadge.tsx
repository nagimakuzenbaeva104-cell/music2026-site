import { Badge } from "@/components/ui/Badge";
import type { ProjectStatus } from "@/lib/types";

const map: Record<ProjectStatus, { label: string; tone: "neutral" | "brand" | "blue" | "green" }> = {
  draft: { label: "Draft", tone: "neutral" },
  uploaded: { label: "Uploaded", tone: "blue" },
  editing: { label: "Editing", tone: "brand" },
  ready: { label: "Ready", tone: "green" },
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const { label, tone } = map[status];
  return <Badge tone={tone}>{label}</Badge>;
}
