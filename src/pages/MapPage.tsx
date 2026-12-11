import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import MapView, { type MapPoint } from '../components/MapView';

import { CategoryTag, Progress, StatusBadge } from '../components/ui';
import { CATEGORIES, PROJECT_STATUSES, type Category } from '../data/types';
import { speciesById } from '../data/species';
import { CATEGORY_COLOR, fmtDate, fmtNum } from '../lib/format';
import { useDemo } from '../lib/store';

export default function MapPage() {
  const { projects, trees } = useDemo();
  const [params, setParams] = useSearchParams();
  const selected = params.get('project');
  const [cats, setCats] = useState<Set<Category>>(new Set(CATEGORIES));
  const [status, setStatus] = useState('');
  const [showTrees, setShowTrees] = useState(false);

  const visible = useMemo(() => projects.filter((p) => cats.has(p.category) && (!status || p.status === status)), [projects, cats, status]);
  const points = useMemo<MapPoint[]>(() => [
    ...visible.map((p) => ({ id: p.id, lat: p.lat, lng: p.lng, label: p.name, category: p.category, kind: 'project' as const })),
    ...(showTrees ? trees.map((t) => ({ id: `tree:${t.id}`, lat: t.lat, lng: t.lng, label: `${t.id} · ${speciesById(t.speciesId)?.common ?? ''}`, kind: 'tree' as const })) : []),
  ], [visible, trees, showTrees]);

  const sel = projects.find((p) => p.id === selected);
  const select = (id: string | null) => {
    const next = new URLSearchParams(params);
    if (id) next.set('project', id); else next.delete('project');
    setParams(next, { replace: true });
  };
  const [treeSel, setTreeSel] = useState<string | null>(null);
  const selTree = trees.find((t) => t.id === treeSel);
  // Tagged trees that belong to the selected project.
  const projTrees = useMemo(() => trees.filter((t) => t.projectId === selected), [trees, selected]);

  const onMapSelect = (id: string) => {
    if (id.startsWith('tree:')) { setTreeSel(id.slice(5)); select(null); } else { setTreeSel(null); select(id); }
  };

  const toggle = (c: Category) => {
    const next = new Set(cats);
    if (next.has(c)) next.delete(c); else next.add(c);
    setCats(next.size ? next : new Set(CATEGORIES));
  };

  return (
    <div className="map-page">
      <aside className="map-side">
        <h1 className="h-md">Climate map</h1>
        <p className="meta">Sample projects across Ethiopia. Select a marker or a project to see its details.</p>

        <div className="map-filters">
          <div className="chips" role="group" aria-label="Show categories">
            {CATEGORIES.map((c) => (
              <button key={c} type="button" className={`chip${cats.has(c) ? ' on' : ''}`} aria-pressed={cats.has(c)} onClick={() => toggle(c)}>
                <span className="dot" style={{ background: CATEGORY_COLOR[c] }} />{c}
              </button>
            ))}
          </div>
          <div className="map-filter-row">
            <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              {PROJECT_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <label className="check"><input type="checkbox" checked={showTrees} onChange={(e) => setShowTrees(e.target.checked)} /> Show tagged trees</label>
          </div>
        </div>

        {sel ? (
          <div className="card pad map-detail">
            <button className="icon-btn close" onClick={() => select(null)} aria-label="Close project details"><X size={18} /></button>
            <div className="detail-tags"><CategoryTag category={sel.category} /><StatusBadge status={sel.status} /></div>
            <h2 className="h-sm">{sel.name}</h2>
            <p className="meta">{sel.area}, {sel.region} · since {fmtDate(sel.startDate)}</p>
            <p>{sel.summary}</p>
            {sel.treeTarget > 0 && (
              <div style={{ display: 'grid', gap: 6 }}>
                <Progress value={sel.treesPlanted} max={sel.treeTarget} label="Planting progress" />
                <span className="meta"><b>{fmtNum(sel.treesPlanted)}</b> of {fmtNum(sel.treeTarget)} trees</span>
              </div>
            )}
            {projTrees.length > 0 && (
              <div className="grove-list">
                <h3 className="h-xs">Tagged trees here ({projTrees.length})</h3>
                <ul>
                  {projTrees.map((t) => {
                    const last = t.monitoring[t.monitoring.length - 1];
                    return (
                      <li key={t.id}>
                        <Link to={`/trees/${t.id}`}>
                          <span className="tag-id">{t.id}</span>
                          <span><b>{speciesById(t.speciesId)?.common}</b><span className="meta">{last?.heightCm} cm · {last?.health}</span></span>
                          <ArrowRight size={16} aria-hidden />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            <Link className="btn primary" to={`/projects/${sel.id}`}>Open project <ArrowRight size={16} /></Link>
          </div>
        ) : selTree ? (
          <div className="card pad map-detail">
            <button className="icon-btn close" onClick={() => setTreeSel(null)} aria-label="Close tree details"><X size={18} /></button>
            <span className="tag-id">{selTree.id}</span>
            <h2 className="h-sm">{speciesById(selTree.speciesId)?.common}</h2>
            <p className="meta">{selTree.place} · planted {fmtDate(selTree.plantedOn)}</p>
            <Link className="btn primary" to={`/trees/${selTree.id}`}>Open tree profile <ArrowRight size={16} /></Link>
          </div>
        ) : (
          <ul className="map-list">
            {visible.map((p) => (
              <li key={p.id}>
                <button onClick={() => select(p.id)}>
                  <span className="dot" style={{ background: CATEGORY_COLOR[p.category] }} />
                  <span><b>{p.name}</b><span className="meta">{p.area} · {p.status}</span></span>
                </button>
              </li>
            ))}
            {!visible.length && <li className="meta" style={{ padding: 12 }}>No projects match these filters.</li>}
          </ul>
        )}
      </aside>
      <div className="map-main">
        <MapView label="Map of sample environmental projects in Ethiopia" height="100%" points={points}
          selected={selected ?? (treeSel ? `tree:${treeSel}` : null)} onSelect={onMapSelect} />
        <div className="map-legend" aria-hidden>
          {CATEGORIES.filter((c) => cats.has(c)).map((c) => <span key={c}><i style={{ background: CATEGORY_COLOR[c] }} />{c}</span>)}
        </div>
      </div>
    </div>
  );
}
