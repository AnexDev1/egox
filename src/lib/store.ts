import { useSyncExternalStore } from 'react';
import { SEED_VERSION, seedState } from '../data/seed';
import type { Contribution, DemoState, MonitoringEntry, Project, Tree } from '../data/types';

// ------------------------------------------------------------------
// Local demo store.
// All reads and writes go through this one module, so swapping
// localStorage for a real API later means changing this file only.
// ------------------------------------------------------------------

const KEY = 'egox-demo-store';

function load(): DemoState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed.version === SEED_VERSION && Array.isArray(parsed.projects)) return parsed;
    }
  } catch {
    // Private mode or corrupted data: fall back to the seed.
  }
  return seedState();
}

let state: DemoState = load();
const listeners = new Set<() => void>();

function commit(next: DemoState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: keep working in memory.
  }
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getState = () => state;

/**
 * React hook: returns the current store and re-renders when it changes.
 * The snapshot is the immutable state object itself, so derived lists are
 * computed in components (with useMemo) rather than inside the snapshot.
 */
export function useDemo(): DemoState {
  return useSyncExternalStore(subscribe, getState);
}

// ---------- helpers ----------
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const uid = () => Math.random().toString(36).slice(2, 9);
export const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || uid();

// ---------- projects ----------
export function upsertProject(p: Project) {
  const exists = state.projects.some((x) => x.id === p.id);
  commit({
    ...state,
    projects: exists ? state.projects.map((x) => (x.id === p.id ? p : x)) : [p, ...state.projects],
  });
}

export function deleteProject(id: string) {
  commit({ ...state, projects: state.projects.filter((p) => p.id !== id), trees: state.trees.filter((t) => t.projectId !== id) });
}

export function addContribution(projectId: string, c: Omit<Contribution, 'id'>) {
  commit({
    ...state,
    projects: state.projects.map((p) => {
      if (p.id !== projectId) return p;
      const planted = c.type === 'Seedlings planted' ? p.treesPlanted + c.amount : p.treesPlanted;
      return { ...p, treesPlanted: planted, contributions: [{ ...c, id: uid() }, ...p.contributions] };
    }),
  });
}

// ---------- trees ----------
export function nextTreeId() {
  const max = state.trees.reduce((m, t) => Math.max(m, Number(t.id.split('-').pop()) || 0), 0);
  return `EGX-T-${String(max + 1).padStart(4, '0')}`;
}

export function upsertTree(t: Tree) {
  const exists = state.trees.some((x) => x.id === t.id);
  commit({ ...state, trees: exists ? state.trees.map((x) => (x.id === t.id ? t : x)) : [t, ...state.trees] });
}

export function deleteTree(id: string) {
  commit({ ...state, trees: state.trees.filter((t) => t.id !== id) });
}

export function addMonitoring(treeId: string, entry: MonitoringEntry) {
  commit({
    ...state,
    trees: state.trees.map((t) =>
      t.id === treeId ? { ...t, monitoring: [...t.monitoring, entry].sort((a, b) => a.date.localeCompare(b.date)) } : t,
    ),
  });
}

// ---------- whole store ----------
export function resetDemo() {
  commit(seedState());
}

export function exportJson() {
  return JSON.stringify(state, null, 2);
}

export function isSeedTree(id: string) {
  return seedState().trees.some((t) => t.id === id);
}
