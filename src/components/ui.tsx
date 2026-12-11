import { useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import type { Category, Project, ProjectStatus, TreeHealth } from '../data/types';
import { CATEGORY_COLOR, fmtNum, HEALTH_TONE, pct, STATUS_TONE } from '../lib/format';

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return <span className={`badge ${STATUS_TONE[status]}`}>{status}</span>;
}

export function HealthBadge({ health }: { health: TreeHealth }) {
  return <span className={`badge ${HEALTH_TONE[health]}`}>{health}</span>;
}

export function CategoryTag({ category }: { category: Category }) {
  return (
    <span className="cat-tag">
      <span className="dot" style={{ background: CATEGORY_COLOR[category] }} />
      {category}
    </span>
  );
}

export function Progress({ value, max, label }: { value: number; max: number; label: string }) {
  const p = pct(value, max);
  return (
    <div className="progress" role="progressbar" aria-label={label} aria-valuenow={p} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ width: `${p}%` }} />
    </div>
  );
}

export function ProjectCard({ p }: { p: Project }) {
  return (
    <Link to={`/projects/${p.id}`} className="card p-card">
      <div className="row">
        <CategoryTag category={p.category} />
        <StatusBadge status={p.status} />
      </div>
      <h3>{p.name}</h3>
      <p>{p.summary}</p>
      <div className="foot">
        {p.treeTarget > 0 ? (
          <>
            <Progress value={p.treesPlanted} max={p.treeTarget} label={`${p.name} planting progress`} />
            <div className="nums">
              <span><b>{fmtNum(p.treesPlanted)}</b> of {fmtNum(p.treeTarget)} trees</span>
              <span>{p.area}</span>
            </div>
          </>
        ) : (
          <div className="nums"><span>{p.region}</span><span>{p.area}</span></div>
        )}
      </div>
    </Link>
  );
}

// ---------- tiny toast ----------
let message: string | null = null;
let timer: number | undefined;
const subs = new Set<() => void>();
export function toast(text: string) {
  message = text;
  subs.forEach((s) => s());
  window.clearTimeout(timer);
  timer = window.setTimeout(() => { message = null; subs.forEach((s) => s()); }, 2600);
}
export function Toaster() {
  const m = useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, () => message);
  return m ? <div className="toast" role="status">{m}</div> : null;
}
