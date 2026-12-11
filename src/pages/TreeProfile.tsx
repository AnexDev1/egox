import { lazy, Suspense, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Copy, Download, Fingerprint, Info, Plus, Printer } from 'lucide-react';
import GrowthChart from '../components/GrowthChart';
import QrCode from '../components/QrCode';
import { HealthBadge, toast } from '../components/ui';
import { speciesById } from '../data/species';
import { TREE_HEALTH, type TreeHealth } from '../data/types';
import { fmtDate } from '../lib/format';
import { chainFingerprints } from '../lib/integrity';
import { decodeTree, qrPng, treeUrl } from '../lib/qr';
import { addMonitoring, isSeedTree, today, useDemo } from '../lib/store';
import NotFound from './NotFound';

const MapView = lazy(() => import('../components/MapView'));

export default function TreeProfile() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const { trees, projects } = useDemo();

  // 1. Look in the local store. 2. Otherwise use the copy carried in the QR link.
  const local = trees.find((t) => t.id === id);
  const shared = useMemo(() => (local ? null : params.get('d') ? decodeTree(params.get('d')!) : null), [local, params]);
  const tree = local ?? (shared && shared.id === id ? shared : null);

  const [prints, setPrints] = useState<string[]>([]);
  const [form, setForm] = useState({ date: today(), height: '', health: 'Healthy' as TreeHealth, note: '', by: '' });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let alive = true;
    if (tree) chainFingerprints(tree.id, tree.monitoring).then((f) => alive && setPrints(f));
    return () => { alive = false; };
  }, [tree]);

  if (!tree) return <NotFound what="tree" />;

  const sp = speciesById(tree.speciesId);
  const proj = projects.find((p) => p.id === tree.projectId);
  const last = tree.monitoring[tree.monitoring.length - 1];
  const link = treeUrl(tree, !isSeedTree(tree.id));
  const ageDays = Math.max(0, Math.round((Date.now() - new Date(tree.plantedOn + 'T00:00:00').getTime()) / 864e5));
  const age = ageDays > 60 ? `${Math.round(ageDays / 30.4)} months` : `${ageDays} days`;

  async function download() {
    const a = document.createElement('a');
    a.href = await qrPng(link);
    a.download = `${tree!.id}-qr.png`;
    a.click();
  }
  async function copy() {
    try { await navigator.clipboard.writeText(link); toast('Profile link copied'); }
    catch { toast('Could not copy. Select the link text instead.'); }
  }
  function addVisit(e: FormEvent) {
    e.preventDefault();
    const h = Number(form.height);
    if (!(h >= 0) || !form.by.trim()) return;
    addMonitoring(tree!.id, { date: form.date, heightCm: Math.round(h), health: form.health, note: form.note.trim() || 'Routine check.', by: form.by.trim() });
    setAdding(false);
    setForm({ ...form, height: '', note: '' });
    toast('Monitoring visit recorded');
  }

  return (
    <div className="wrap detail tree-page">
      <Link to="/trees" className="back"><ArrowLeft size={16} /> Tree registry</Link>

      {!local && (
        <div className="notice"><Info size={18} /> This tree was registered on another device. You're seeing the copy carried inside its QR code, which includes the latest four visits.</div>
      )}

      <header className="tree-head">
        <div>
          <span className="tag-id">{tree.id}</span>
          <h1>{sp?.common ?? 'Unknown species'}</h1>
          <p className="tree-names"><span className="am">{sp?.amharic}</span> · <i>{sp?.scientific}</i></p>
        </div>
        <HealthBadge health={last.health} />
      </header>

      <div className="detail-grid">
        <div className="detail-main">
          <dl className="tree-facts card">
            <div><dt>Planted</dt><dd>{fmtDate(tree.plantedOn)}</dd><span className="meta">{age} ago</span></div>
            <div><dt>Height now</dt><dd>{last.heightCm} cm</dd><span className="meta">checked {fmtDate(last.date)}</span></div>
            <div><dt>Planted by</dt><dd>{tree.contributor}</dd><span className="meta">fictional contributor</span></div>
            <div><dt>Project</dt><dd>{proj ? <Link to={`/projects/${proj.id}`}>{proj.name}</Link> : 'Recorded on another device'}</dd><span className="meta">{tree.place}</span></div>
          </dl>

          {sp && (
            <section className="block species-card card pad">
              <h2 className="h-sm">About this species</h2>
              <p>{sp.note} {sp.native && 'Native to Ethiopia.'} Typically reaches about {sp.matureHeightM} m when mature.</p>
            </section>
          )}

          <section className="block">
            <h2 className="h-sm">Growth</h2>
            <div className="card pad"><GrowthChart entries={tree.monitoring} /></div>
          </section>

          <section className="block">
            <div className="block-head">
              <h2 className="h-sm">Monitoring history</h2>
              {local && <button className="btn primary small" onClick={() => setAdding((a) => !a)} aria-expanded={adding}><Plus size={16} /> Record a visit</button>}
            </div>
            {adding && (
              <form className="card pad contrib-form" onSubmit={addVisit}>
                <div className="form-grid">
                  <label className="field">Visit date<input type="date" required value={form.date} max={today()} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
                  <label className="field">Height (cm)<input type="number" min={0} required inputMode="numeric" value={form.height} onChange={(e) => setForm({ ...form, height: e.target.value })} /></label>
                  <label className="field">Health
                    <select value={form.health} onChange={(e) => setForm({ ...form, health: e.target.value as TreeHealth })}>{TREE_HEALTH.map((h) => <option key={h}>{h}</option>)}</select>
                  </label>
                  <label className="field">Recorded by<input required value={form.by} onChange={(e) => setForm({ ...form, by: e.target.value })} placeholder="Volunteer or team (fictional)" /></label>
                  <label className="field full">Note<input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="What did you observe?" /></label>
                </div>
                <div className="btn-row" style={{ marginTop: 14 }}>
                  <button className="btn primary" type="submit">Save visit</button>
                  <button className="btn" type="button" onClick={() => setAdding(false)}>Cancel</button>
                </div>
              </form>
            )}
            <ol className="timeline visits">
              {[...tree.monitoring].map((m, i) => ({ m, i })).reverse().map(({ m, i }) => (
                <li key={m.date + i}>
                  <div className="visit-top">
                    <span className="meta">{fmtDate(m.date)}</span>
                    <HealthBadge health={m.health} />
                  </div>
                  <b>{m.heightCm} cm</b>
                  <p>{m.note} <span className="meta">· {m.by}</span></p>
                  {prints[i] && <code className="fp" title={`Fingerprint: ${prints[i]}`}><Fingerprint size={13} /> {prints[i].slice(0, 12)}…</code>}
                </li>
              ))}
            </ol>
            {prints.length === tree.monitoring.length && (
              <p className="chain-ok"><CheckCircle2 size={16} /> {prints.length} visits, each fingerprinted together with the one before it. Changing any past visit would change every fingerprint after it.</p>
            )}
          </section>
        </div>

        <aside className="detail-side">
          <div className="card qr-tag">
            <div className="qr-tag-head"><span>E-GOX tree identity</span><span className="tag-id light">{tree.id}</span></div>
            <QrCode text={link} label={`QR code linking to the profile of tree ${tree.id}`} size={196} />
            <b>{sp?.common}</b>
            <span className="meta">Planted {fmtDate(tree.plantedOn)}</span>
            <div className="btn-row" style={{ justifyContent: 'center' }}>
              <button className="btn small" onClick={download}><Download size={16} /> PNG</button>
              <button className="btn small" onClick={copy}><Copy size={16} /> Link</button>
              <button className="btn small" onClick={() => window.print()}><Printer size={16} /> Print tag</button>
            </div>
            {!isSeedTree(tree.id) && <p className="meta" style={{ fontSize: 13 }}>This QR carries the record itself, so it opens on any phone.</p>}
          </div>
          <div className="card side-card">
            <Suspense fallback={<div className="map-box" style={{ height: 220 }} />}>
              <MapView label={`Location of tree ${tree.id}`} height={220} focus={{ lat: tree.lat, lng: tree.lng, zoom: 11 }}
                points={[{ id: tree.id, lat: tree.lat, lng: tree.lng, label: tree.id, kind: 'tree' }]} />
            </Suspense>
            <p className="meta" style={{ padding: '12px 18px' }}>{tree.place} · {tree.lat.toFixed(3)}, {tree.lng.toFixed(3)}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
