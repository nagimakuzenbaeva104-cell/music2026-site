"use client";

import { CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { shortFormats, subtitleStyles } from "@/lib/demo-data";
import { useDemoStore } from "@/lib/store";
import type { Platform, Settings } from "@/lib/types";

const inputClass = "mt-1.5 h-10 w-full rounded-lg border border-ink-600 bg-ink-850 px-3 text-sm text-white";

export default function SettingsPage() {
  const { settings, saveSettings, resetDemo, hydrated } = useDemoStore();
  const [form, setForm] = useState<Settings>(settings);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Re-sync when local storage loads, on save, and after a reset.
  useEffect(() => {
    if (hydrated) setForm(settings);
  }, [hydrated, settings]);

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  };

  const dirty = JSON.stringify(form) !== JSON.stringify(settings);

  return (
    <div className="max-w-3xl space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveSettings({ ...form, displayName: form.displayName.trim() || "Creator" });
          setSaved(true);
        }}
        className="space-y-6"
      >
        <Card>
          <CardHeader title="Profile" description="Shown in the dashboard. No account is created — this stays in your browser." />
          <label htmlFor="name" className="text-sm text-zinc-300">
            Display name
          </label>
          <input id="name" className={inputClass} value={form.displayName} maxLength={40} onChange={(e) => set("displayName", e.target.value)} />
        </Card>

        <Card>
          <CardHeader title="Defaults" description="Pre-selected on the Upload and AI Shorts pages." />
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="platform" className="text-sm text-zinc-300">
                Platform
              </label>
              <select id="platform" className={inputClass} value={form.defaultPlatform} onChange={(e) => set("defaultPlatform", e.target.value as Platform)}>
                {["YouTube", "TikTok", "Instagram"].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="format" className="text-sm text-zinc-300">
                Shorts format
              </label>
              <select id="format" className={inputClass} value={form.defaultFormat} onChange={(e) => set("defaultFormat", e.target.value as Settings["defaultFormat"])}>
                {shortFormats.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="subs" className="text-sm text-zinc-300">
                Subtitle style
              </label>
              <select id="subs" className={inputClass} value={form.defaultSubtitleStyle} onChange={(e) => set("defaultSubtitleStyle", e.target.value as Settings["defaultSubtitleStyle"])}>
                {subtitleStyles.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Preferences" description="Saved now, used once these features launch." />
          <div className="space-y-4">
            <Toggle label="Auto-generate captions" checked={form.autoCaptions} onChange={(v) => set("autoCaptions", v)} />
            <Toggle label="Email me when clips are ready" checked={form.emailNotifications} onChange={(v) => set("emailNotifications", v)} />
          </div>
        </Card>

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={!dirty}>
            Save changes
          </Button>
          {saved && !dirty && (
            <span className="flex items-center gap-1.5 text-sm text-emerald-300" role="status">
              <CheckCircle2 className="h-4 w-4" /> Saved in this browser
            </span>
          )}
        </div>
      </form>

      <Card className="border-red-500/20">
        <CardHeader title="Reset demo data" description="Restores the sample projects and default settings, and removes your local projects and queued jobs." />
        {confirmReset ? (
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => {
                resetDemo();
                setConfirmReset(false);
                setSaved(false);
              }}
            >
              Yes, reset everything
            </Button>
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          <Button variant="danger" onClick={() => setConfirmReset(true)}>
            Reset demo data
          </Button>
        )}
      </Card>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      <span className="text-sm text-zinc-200">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-gradient-to-r from-brand-600 to-accent-500" : "bg-ink-600"}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </label>
  );
}
