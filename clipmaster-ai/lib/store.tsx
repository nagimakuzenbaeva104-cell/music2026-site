"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { defaultSettings, demoProjects } from "./demo-data";
import type { Project, Settings, ShortJob } from "./types";
import { uid } from "./utils";

const STORAGE_KEY = "clipmaster-demo-state-v1";

interface PersistedState {
  projects: Project[];
  jobs: ShortJob[];
  settings: Settings;
}

interface StoreValue extends PersistedState {
  hydrated: boolean;
  /** Session-only object URLs for files picked on the upload page (never persisted, never uploaded). */
  previewUrls: Record<string, string>;
  setPreviewUrl: (projectId: string, url: string) => void;
  addProject: (p: Omit<Project, "id" | "createdAt" | "isDemo">) => Project;
  updateProject: (id: string, patch: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  addJob: (j: Omit<ShortJob, "id" | "createdAt" | "status">) => void;
  clearJobs: () => void;
  saveSettings: (s: Settings) => void;
  resetDemo: () => void;
}

const initialState: PersistedState = { projects: demoProjects, jobs: [], settings: defaultSettings };

const StoreContext = createContext<StoreValue | null>(null);

export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(initialState);
  const [hydrated, setHydrated] = useState(false);
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({});

  // Load from localStorage after mount to avoid server/client mismatch.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        setState({
          projects: parsed.projects ?? demoProjects,
          jobs: parsed.jobs ?? [],
          settings: { ...defaultSettings, ...parsed.settings },
        });
      }
    } catch {
      // Corrupt storage: fall back to demo data.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const addProject = useCallback<StoreValue["addProject"]>((p) => {
    const project: Project = { ...p, id: uid(), createdAt: new Date().toISOString(), isDemo: false };
    setState((s) => ({ ...s, projects: [project, ...s.projects] }));
    return project;
  }, []);

  const updateProject = useCallback<StoreValue["updateProject"]>((id, patch) => {
    setState((s) => ({ ...s, projects: s.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  }, []);

  const deleteProject = useCallback<StoreValue["deleteProject"]>((id) => {
    setState((s) => ({
      ...s,
      projects: s.projects.filter((p) => p.id !== id),
      jobs: s.jobs.filter((j) => j.projectId !== id),
    }));
  }, []);

  const addJob = useCallback<StoreValue["addJob"]>((j) => {
    const job: ShortJob = { ...j, id: uid(), createdAt: new Date().toISOString(), status: "queued-demo" };
    setState((s) => ({ ...s, jobs: [job, ...s.jobs] }));
  }, []);

  const clearJobs = useCallback(() => setState((s) => ({ ...s, jobs: [] })), []);
  const saveSettings = useCallback((settings: Settings) => setState((s) => ({ ...s, settings })), []);
  const resetDemo = useCallback(() => setState(initialState), []);
  const setPreviewUrl = useCallback((projectId: string, url: string) => {
    setPreviewUrls((m) => ({ ...m, [projectId]: url }));
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      ...state,
      hydrated,
      previewUrls,
      setPreviewUrl,
      addProject,
      updateProject,
      deleteProject,
      addJob,
      clearJobs,
      saveSettings,
      resetDemo,
    }),
    [state, hydrated, previewUrls, setPreviewUrl, addProject, updateProject, deleteProject, addJob, clearJobs, saveSettings, resetDemo],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useDemoStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useDemoStore must be used inside <DemoStoreProvider>");
  return ctx;
}
