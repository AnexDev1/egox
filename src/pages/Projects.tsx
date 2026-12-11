import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Map, Search, X } from 'lucide-react';
import { ProjectCard } from '../components/ui';
import { CATEGORIES, PROJECT_STATUSES } from '../data/types';
import { CATEGORY_COLOR } from '../lib/format';
import { useDemo } from '../lib/store';

export default function Projects() {
  const { projects } = useDemo();
  // Filters live in the URL, so a filtered view can be shared or bookmarked.
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const cat = params.get('category') ?? '';
  const status = params.get('status') ?? '';
  const region = params.get('region') ?? '';

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const regions = useMemo(() => [...new Set(projects.map((p) => p.region))].sort(), [projects]);
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return projects.filter((p) =>
      (!cat || p.category === cat) &&
      (!status || p.status === status) &&
      (!region || p.region === region) &&
      (!needle || `${p.name} ${p.summary} ${p.area} ${p.region}`.toLowerCase().includes(needle)));
  }, [projects, q, cat, status, region]);

  const filtered = q || cat || status || region;

  return (
    <div className="wrap">
      <header className="page-head">
        <h1>Projects</h1>
        <p className="lede">Sample environmental initiatives across Ethiopia. Open one to see its progress, the trees it has tagged and every logged contribution.</p>
      </header>

      <div className="filters card">
        <label className="search">
          <Search size={18} aria-hidden />
          <span className="sr-only">Search projects</span>
          <input value={q} onChange={(e) => set('q', e.target.value)} placeholder="Search by name or place" />
        </label>
        <select aria-label="Filter by status" value={status} onChange={(e) => set('status', e.target.value)}>
          <option value="">All statuses</option>
          {PROJECT_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Filter by region" value={region} onChange={(e) => set('region', e.target.value)}>
          <option value="">All regions</option>
          {regions.map((r) => <option key={r}>{r}</option>)}
        </select>
        <div className="chips" role="group" aria-label="Filter by category">
          {CATEGORIES.map((c) => (
            <button key={c} type="button" className={`chip${cat === c ? ' on' : ''}`} aria-pressed={cat === c} onClick={() => set('category', cat === c ? '' : c)}>
              <span className="dot" style={{ background: CATEGORY_COLOR[c] }} />{c}
            </button>
          ))}
        </div>
      </div>

      <div className="list-bar">
        <span className="meta">{list.length} of {projects.length} projects</span>
        <div className="btn-row">
          {filtered && <button className="btn small" onClick={() => setParams({}, { replace: true })}><X size={16} /> Clear filters</button>}
          <Link className="btn small" to="/map"><Map size={16} /> View on map</Link>
        </div>
      </div>

      {list.length ? (
        <div className="grid-3" style={{ paddingBottom: 72 }}>{list.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
      ) : (
        <div className="empty card" style={{ marginBottom: 72 }}>
          <h3>No projects match these filters</h3>
          <p style={{ marginTop: 8 }}>Try another region or category, or clear the filters.</p>
        </div>
      )}
    </div>
  );
}
