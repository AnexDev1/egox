import { lazy, Suspense, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Database, Download, Pencil, Plus, QrCode as QrIcon, RotateCcw, Trash2, X } from 'lucide-react';
import QrCode from '../components/QrCode';
import { toast } from '../components/ui';
import { SPECIES, speciesById } from '../data/species';
import { CATEGORIES, PROJECT_STATUSES, TREE_HEALTH, type Project, type ProjectStatus, type Tree, type TreeHealth } from '../data/types';
import { CATEGORY_COLOR, fmtNum } from '../lib/format';
import { inEthiopia } from '../lib/geo';
import { nearestTown } from '../lib/places';
import { qrPng, treeUrl } from '../lib/qr';
import {
  addMonitoring, deleteProject, deleteTree, exportJson, isSeedTree, nextTreeId, resetDemo, slugify, today, upsertProject, upsertTree, useDemo,
} from '../lib/store';

type Tab = 'projects' | 'trees';

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <>
      <div className="drawer-back" onClick={onClose} />
      <div className="modal card" role="dialog" aria-modal="true" aria-label={title} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
        <div className="drawer-head"><h3 style={{ fontSize: 18 }}>{title}</h3><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
        <div className="modal-body">{children}</div>
      </div>
    </>
  );
}

function ConfirmButton({ onConfirm, label }: { onConfirm: () => void; label: string }) {
  const [armed, setArmed] = useState(false);
  return armed ? (
    <span className="confirm">
      <button className="btn small danger" onClick={onConfirm}>Confirm</button>
      <button className="btn small" onClick={() => setArmed(false)}>Keep</button>
    </span>
  ) : (
    <button className="icon-btn sm" onClick={() => setArmed(true)} aria-label={label} title={label}><Trash2 size={16} /></button>
  );
}

// The picker pulls in Leaflet, so it loads only when a form opens.
const LocationPicker = lazy(() => import('../components/LocationPicker'));
const pickerFallback = <div className="picker-map picker-loading">Loading map…</div>;

// ---------------- project editor ----------------
const blankProject = (): Project => ({
  id: '', name: '', summary: '', description: '', category: 'Reforestation', status: 'Planning', region: '', area: '',
  lat: 9.03, lng: 38.74, startDate: today(), steward: '', hectares: 0, treeTarget: 0, treesPlanted: 0, contributions: [], updates: [],
});

function ProjectForm({ initial, projects, onDone }: { initial: Project; projects: Project[]; onDone: (p: Project) => void }) {
  const [p, setP] = useState<Project>(initial);
  const [error, setError] = useState('');
  const set = <K extends keyof Project>(k: K, v: Project[K]) => setP((x) => ({ ...x, [k]: v }));
  // Region and area are suggested from the nearest town while they are empty
  // or still hold the last suggestion; anything the user typed is kept.
  const suggested = useRef({ region: '', area: '' });
  const pickLocation = (lat: number, lng: number) => {
    const town = nearestTown(lat, lng);
    const area = town.km < 8 ? town.name : `Near ${town.name}`;
    setP((x) => {
      const next = { ...x, lat, lng };
      if (!x.region.trim() || x.region === suggested.current.region) next.region = town.region;
      if (!x.area.trim() || x.area === suggested.current.area) next.area = area;
      return next;
    });
    suggested.current = { region: town.region, area };
  };
  const others = useMemo(() => projects.filter((x) => x.id !== initial.id).map((x) => ({ lat: x.lat, lng: x.lng, label: x.name })), [projects, initial.id]);

  function save(e: FormEvent) {
    e.preventDefault();
    if (!p.name.trim() || !p.region.trim() || !p.area.trim()) return setError('Name, region and area are required.');
    if (!inEthiopia(p.lng, p.lat)) return setError('The location is outside Ethiopia. Pick a place inside the border.');
    if (p.treesPlanted > p.treeTarget && p.treeTarget > 0) return setError('Trees planted cannot exceed the target.');
    onDone({ ...p, id: p.id || slugify(p.name), name: p.name.trim(), summary: p.summary.trim() || p.name.trim() });
  }

  return (
    <form onSubmit={save}>
      <div className="form-grid">
        <label className="field full">Project name<input required value={p.name} onChange={(e) => set('name', e.target.value)} /></label>
        <label className="field full">One-line summary<input value={p.summary} onChange={(e) => set('summary', e.target.value)} /></label>
        <label className="field full">Description<textarea value={p.description} onChange={(e) => set('description', e.target.value)} /></label>
        <label className="field">Category
          <select value={p.category} onChange={(e) => set('category', e.target.value as Project['category'])}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label className="field">Status
          <select value={p.status} onChange={(e) => set('status', e.target.value as ProjectStatus)}>{PROJECT_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        </label>
        <div className="field full">
          <span>Location</span>
          <Suspense fallback={pickerFallback}>
            <LocationPicker lat={p.lat} lng={p.lng} onChange={pickLocation} color={CATEGORY_COLOR[p.category]} others={others} precision={3} />
          </Suspense>
          <details className="coords">
            <summary>Enter coordinates instead</summary>
            <div className="form-grid">
              <label className="field">Latitude<input type="number" step="0.001" required value={p.lat} onChange={(e) => set('lat', Number(e.target.value))} /></label>
              <label className="field">Longitude<input type="number" step="0.001" required value={p.lng} onChange={(e) => set('lng', Number(e.target.value))} /></label>
            </div>
          </details>
        </div>
        <label className="field">Region<input required value={p.region} onChange={(e) => set('region', e.target.value)} placeholder="e.g. Oromia" /></label>
        <label className="field">Area<input required value={p.area} onChange={(e) => set('area', e.target.value)} placeholder="e.g. Jimma Zone" /></label>
        <label className="field">Start date<input type="date" value={p.startDate} onChange={(e) => set('startDate', e.target.value)} /></label>
        <label className="field">Steward (fictional)<input value={p.steward} onChange={(e) => set('steward', e.target.value)} /></label>
        <label className="field">Tree target<input type="number" min={0} value={p.treeTarget} onChange={(e) => set('treeTarget', Number(e.target.value))} /></label>
        <label className="field">Trees planted<input type="number" min={0} value={p.treesPlanted} onChange={(e) => set('treesPlanted', Number(e.target.value))} /></label>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="btn-row" style={{ marginTop: 16 }}><button className="btn primary" type="submit">{initial.id ? 'Save changes' : 'Create project'}</button></div>
    </form>
  );
}

// ---------------- tree editor ----------------
function TreeForm({ initial, projects, onDone }: { initial: Tree; projects: Project[]; onDone: (t: Tree) => void }) {
  const [t, setT] = useState<Tree>(initial);
  const [height, setHeight] = useState(String(initial.monitoring[0]?.heightCm ?? 25));
  const [error, setError] = useState('');
  const isNew = initial.monitoring.length === 0;
  const set = <K extends keyof Tree>(k: K, v: Tree[K]) => setT((x) => ({ ...x, [k]: v }));

  function pickProject(id: string) {
    const p = projects.find((x) => x.id === id);
    setT((x) => ({ ...x, projectId: id, ...(p && isNew ? { lat: +(p.lat + (Math.random() - 0.5) * 0.02).toFixed(4), lng: +(p.lng + (Math.random() - 0.5) * 0.02).toFixed(4), place: p.area } : {}) }));
  }

  function save(e: FormEvent) {
    e.preventDefault();
    if (!t.contributor.trim() || !t.place.trim()) return setError('Contributor and place are required.');
    if (!inEthiopia(t.lng, t.lat)) return setError('The coordinates are outside Ethiopia.');
    const monitoring = isNew
      ? [{ date: t.plantedOn, heightCm: Math.max(0, Math.round(Number(height) || 0)), health: 'Healthy' as TreeHealth, note: 'Planted and tagged.', by: t.contributor.trim() }]
      : t.monitoring;
    onDone({ ...t, contributor: t.contributor.trim(), place: t.place.trim(), monitoring });
  }

  return (
    <form onSubmit={save}>
      <div className="form-grid">
        <label className="field">Species
          <select value={t.speciesId} onChange={(e) => set('speciesId', e.target.value)}>{SPECIES.map((s) => <option key={s.id} value={s.id}>{s.common} ({s.scientific})</option>)}</select>
        </label>
        <label className="field">Project
          <select value={t.projectId} onChange={(e) => pickProject(e.target.value)}>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        </label>
        <label className="field">Planted on<input type="date" required max={today()} value={t.plantedOn} onChange={(e) => set('plantedOn', e.target.value)} /></label>
        <label className="field">Planted by (fictional)<input required value={t.contributor} onChange={(e) => set('contributor', e.target.value)} /></label>
        <label className="field full">Place<input required value={t.place} onChange={(e) => set('place', e.target.value)} placeholder="e.g. Schoolyard row C, Bole" /></label>
        <div className="field full">
          <span>Exact spot</span>
          <Suspense fallback={pickerFallback}>
            <LocationPicker lat={t.lat} lng={t.lng} onChange={(lat, lng) => setT((x) => ({ ...x, lat, lng }))} color="#1f6b46" zoom={13} />
          </Suspense>
          <details className="coords">
            <summary>Enter coordinates instead</summary>
            <div className="form-grid">
              <label className="field">Latitude<input type="number" step="0.0001" required value={t.lat} onChange={(e) => set('lat', Number(e.target.value))} /></label>
              <label className="field">Longitude<input type="number" step="0.0001" required value={t.lng} onChange={(e) => set('lng', Number(e.target.value))} /></label>
            </div>
          </details>
        </div>
        {isNew && <label className="field">Height at planting (cm)<input type="number" min={0} value={height} onChange={(e) => setHeight(e.target.value)} /></label>}
      </div>
      {!isNew && <p className="meta" style={{ marginTop: 12 }}>Monitoring history can't be edited here. Record a new visit from the tree profile, so the log stays traceable.</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="btn-row" style={{ marginTop: 16 }}><button className="btn primary" type="submit">{isNew ? 'Register tree' : 'Save changes'}</button></div>
    </form>
  );
}

// ---------------- page ----------------
export default function Dashboard() {
  const { projects, trees } = useDemo();
  const [tab, setTab] = useState<Tab>('projects');
  const [editP, setEditP] = useState<Project | null>(null);
  const [editT, setEditT] = useState<Tree | null>(null);
  const [qrFor, setQrFor] = useState<Tree | null>(null);
  const [resetting, setResetting] = useState(false);

  const counts = useMemo(() => PROJECT_STATUSES.map((s) => ({ s, n: projects.filter((p) => p.status === s).length })), [projects]);
  const planted = projects.reduce((a, p) => a + p.treesPlanted, 0);
  const needsCare = trees.filter((t) => t.monitoring[t.monitoring.length - 1].health !== 'Healthy').length;

  function newTree() {
    const p = projects[0];
    if (!p) return toast('Create a project first');
    setEditT({ id: nextTreeId(), speciesId: SPECIES[0].id, projectId: p.id, plantedOn: today(), place: p.area, lat: p.lat, lng: p.lng, contributor: '', monitoring: [] });
  }

  function setHealth(t: Tree, health: TreeHealth) {
    const last = t.monitoring[t.monitoring.length - 1];
    // A status change is recorded as a new visit, never by overwriting history.
    addMonitoring(t.id, { date: today(), heightCm: last.heightCm, health, note: `Status changed to ${health} from the dashboard.`, by: 'Dashboard (demo admin)' });
    toast(`${t.id} marked ${health}`);
  }

  function download() {
    const blob = new Blob([exportJson()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `egox-demo-data-${today()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="wrap dashboard">
      <header className="page-head dash-head">
        <div>
          <h1>Management dashboard</h1>
          <p className="lede">Create and edit sample projects and trees, and update their status.</p>
        </div>
        <div className="store-note card">
          <Database size={18} />
          <div><b>Local demo store</b><span className="meta">Changes are saved in this browser only (localStorage).</span></div>
        </div>
      </header>

      <dl className="kpis">
        <div className="card"><dt>Projects</dt><dd>{projects.length}</dd><span className="meta">{counts.filter((c) => c.n).map((c) => `${c.n} ${c.s.toLowerCase()}`).join(' · ')}</span></div>
        <div className="card"><dt>Trees recorded</dt><dd>{fmtNum(planted)}</dd><span className="meta">across all projects</span></div>
        <div className="card"><dt>Tagged trees</dt><dd>{trees.length}</dd><span className="meta">with QR identity</span></div>
        <div className="card"><dt>Need attention</dt><dd>{needsCare}</dd><span className="meta">trees not marked healthy</span></div>
      </dl>

      <div className="dash-bar">
        <div className="tabs" role="tablist" aria-label="Records">
          <button role="tab" aria-selected={tab === 'projects'} className={tab === 'projects' ? 'on' : ''} onClick={() => setTab('projects')}>Projects</button>
          <button role="tab" aria-selected={tab === 'trees'} className={tab === 'trees' ? 'on' : ''} onClick={() => setTab('trees')}>Trees</button>
        </div>
        <div className="btn-row">
          {tab === 'projects'
            ? <button className="btn primary small" onClick={() => setEditP(blankProject())}><Plus size={16} /> New project</button>
            : <button className="btn primary small" onClick={newTree}><Plus size={16} /> Register tree</button>}
          <button className="btn small" onClick={download}><Download size={16} /> Export JSON</button>
          <button className="btn small" onClick={() => setResetting(true)}><RotateCcw size={16} /> Reset demo</button>
        </div>
      </div>

      {tab === 'projects' ? (
        <div className="card table-wrap">
          <table className="dash-table">
            <thead><tr><th>Project</th><th>Category</th><th>Region</th><th>Status</th><th className="num">Planted</th><th aria-label="Actions" /></tr></thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id}>
                  <td><Link to={`/projects/${p.id}`}><b>{p.name}</b></Link></td>
                  <td>{p.category}</td>
                  <td>{p.region}</td>
                  <td>
                    <select className="status-select" aria-label={`Status of ${p.name}`} value={p.status}
                      onChange={(e) => { upsertProject({ ...p, status: e.target.value as ProjectStatus }); toast(`${p.name}: ${e.target.value}`); }}>
                      {PROJECT_STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="num">{p.treeTarget ? `${fmtNum(p.treesPlanted)} / ${fmtNum(p.treeTarget)}` : '—'}</td>
                  <td className="actions">
                    <button className="icon-btn sm" onClick={() => setEditP(p)} aria-label={`Edit ${p.name}`} title="Edit"><Pencil size={16} /></button>
                    <ConfirmButton label={`Delete ${p.name}`} onConfirm={() => { deleteProject(p.id); toast('Project deleted'); }} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!projects.length && <div className="empty">No projects. Create one, or reset the demo data.</div>}
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="dash-table">
            <thead><tr><th>Tree ID</th><th>Species</th><th>Project</th><th>Health</th><th className="num">Height</th><th className="num">Visits</th><th aria-label="Actions" /></tr></thead>
            <tbody>
              {trees.map((t) => {
                const last = t.monitoring[t.monitoring.length - 1];
                return (
                  <tr key={t.id}>
                    <td><Link to={`/trees/${t.id}`} className="tag-id">{t.id}</Link></td>
                    <td>{speciesById(t.speciesId)?.common}</td>
                    <td className="meta">{projects.find((p) => p.id === t.projectId)?.name ?? '—'}</td>
                    <td>
                      <select className="status-select" aria-label={`Health of ${t.id}`} value={last.health} onChange={(e) => setHealth(t, e.target.value as TreeHealth)}>
                        {TREE_HEALTH.map((h) => <option key={h}>{h}</option>)}
                      </select>
                    </td>
                    <td className="num">{last.heightCm} cm</td>
                    <td className="num">{t.monitoring.length}</td>
                    <td className="actions">
                      <button className="icon-btn sm" onClick={() => setQrFor(t)} aria-label={`QR code for ${t.id}`} title="QR code"><QrIcon size={16} /></button>
                      <button className="icon-btn sm" onClick={() => setEditT(t)} aria-label={`Edit ${t.id}`} title="Edit"><Pencil size={16} /></button>
                      <ConfirmButton label={`Delete ${t.id}`} onConfirm={() => { deleteTree(t.id); toast('Tree deleted'); }} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!trees.length && <div className="empty">No trees. Register one, or reset the demo data.</div>}
        </div>
      )}
      <p className="meta" style={{ margin: '14px 0 72px' }}>Changing a tree's health adds a monitoring visit instead of overwriting history. Deleting a project also removes its tagged trees.</p>

      {editP && (
        <Modal title={editP.id ? 'Edit project' : 'New project'} onClose={() => setEditP(null)}>
          <ProjectForm initial={editP} projects={projects} onDone={(p) => {
            if (!editP.id && projects.some((x) => x.id === p.id)) p = { ...p, id: `${p.id}-${Date.now().toString(36).slice(-4)}` };
            upsertProject(p); setEditP(null); toast(editP.id ? 'Project saved' : 'Project created');
          }} />
        </Modal>
      )}
      {editT && (
        <Modal title={editT.monitoring.length ? `Edit ${editT.id}` : `Register ${editT.id}`} onClose={() => setEditT(null)}>
          <TreeForm initial={editT} projects={projects} onDone={(t) => {
            const isNew = !editT.monitoring.length;
            upsertTree(t); setEditT(null);
            if (isNew) setQrFor(t); else toast('Tree saved');
          }} />
        </Modal>
      )}
      {qrFor && (
        <Modal title={`QR identity for ${qrFor.id}`} onClose={() => setQrFor(null)}>
          <div className="qr-modal">
            <QrCode text={treeUrl(qrFor, !isSeedTree(qrFor.id))} label={`QR code for ${qrFor.id}`} size={220} />
            <p>Print this on the tree's tag. Scanning it opens the tree's public profile{!isSeedTree(qrFor.id) && ', even on a phone that has never opened this demo'}.</p>
            <div className="btn-row" style={{ justifyContent: 'center' }}>
              <button className="btn" onClick={async () => { const a = document.createElement('a'); a.href = await qrPng(treeUrl(qrFor, !isSeedTree(qrFor.id))); a.download = `${qrFor.id}-qr.png`; a.click(); }}><Download size={16} /> Download PNG</button>
              <Link className="btn primary" to={`/trees/${qrFor.id}`}>Open profile</Link>
            </div>
          </div>
        </Modal>
      )}
      {resetting && (
        <Modal title="Reset demo data?" onClose={() => setResetting(false)}>
          <p>This replaces everything in this browser with the original sample projects and trees. Your changes will be lost.</p>
          <div className="btn-row" style={{ marginTop: 16 }}>
            <button className="btn primary" onClick={() => { resetDemo(); setResetting(false); toast('Demo data reset'); }}>Reset data</button>
            <button className="btn" onClick={() => setResetting(false)}>Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
