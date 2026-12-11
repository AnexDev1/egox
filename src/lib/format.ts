import type { Category, ProjectStatus, TreeHealth } from '../data/types';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-07-11" -> "11 Jul 2026". Parsed by hand so no timezone shift. */
export function fmtDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${months[m - 1]} ${y}`;
}

export const fmtNum = (n: number) => n.toLocaleString('en-US');

export const pct = (a: number, b: number) => (b > 0 ? Math.min(100, Math.round((a / b) * 100)) : 0);

/** Category colours, shared by the map, the hero map and the badges. */
export const CATEGORY_COLOR: Record<Category, string> = {
  Reforestation: '#2f9e5b',
  Agroforestry: '#8a6d1f',
  Watershed: '#2a7fb8',
  Biodiversity: '#7b4bb3',
  'Urban greening': '#1f9a8e',
  'Soil conservation': '#b5562d',
  'Clean energy': '#c99a12',
};

export const STATUS_TONE: Record<ProjectStatus, string> = {
  Planning: 'tone-plan',
  Active: 'tone-active',
  Monitoring: 'tone-monitor',
  Completed: 'tone-done',
};

export const HEALTH_TONE: Record<TreeHealth, string> = {
  Healthy: 'tone-active',
  'Needs care': 'tone-plan',
  Lost: 'tone-lost',
};
