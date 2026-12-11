import { lazy, Suspense, useMemo, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, HandHeart, MapPin, Ruler, Sprout, Users } from 'lucide-react';
import { CategoryTag, HealthBadge, Progress, StatusBadge, toast } from '../components/ui';
import { speciesById } from '../data/species';
import { CONTRIBUTION_TYPES, type ContributionType } from '../data/types';
import { fmtDate, fmtNum, pct } from '../lib/format';
import { addContribution, today, useDemo } from '../lib/store';
import NotFound from './NotFound';

const MapView = lazy(() => import('../components/MapView'));

const UNIT: Record<ContributionType, [string, string]> = {
  'Seedlings planted': ['seedling', 'seedlings'],
  'Volunteer hours': ['hour', 'hours'],
  'Nursery supplies': ['item', 'items'],
  'Monitoring visit': ['visit', 'visits'],
};
const unit = (t: ContributionType, n: number) => UNIT[t][n === 1 ? 0 : 1];

export default function ProjectDetail() {
  const { id } = useParams();
  const { projects, trees } = useDemo();
  const p = projects.find((x) => x.id === id);
  const tagged = useMemo(() => trees.filter((t) => t.projectId === id), [trees, id]);

  const [form, setForm] = useState({ contributor: '', type: 'Seedlings planted' as ContributionType, amount: '', note: '' });
  const [open, setOpen] = useState(false);

  if (!p) return <NotFound what="project" />;

  const totals = CONTRIBUTION_TYPES.map((t) => ({ t, sum: p.contributions.filter((c) => c.type === t).reduce((a, c) => a + c.amount, 0) })).filter((x) => x.sum > 0);

  function submit(e: FormEvent) {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!form.contributor.trim() || !(amount > 0)) return;
    addContribution(p!.id, { date: today(), contributor: form.contributor.trim(), type: form.type, amount, note: form.note.trim() || undefined });
    setForm({ contributor: '', type: form.type, amount: '', note: '' });
    setOpen(false);
    toast('Contribution added to the public log');
  }

  return (
    <div className="wrap detail">
      <Link to="/projects" className="back"><ArrowLeft size={16} /> All projects</Link>

      <header className="detail-head">
        <div className="detail-tags"><CategoryTag category={p.category} /><StatusBadge status={p.status} /></div>
        <h1>{p.name}</h1>
        <p className="lede">{p.summary}</p>
      </header>

      <div className="detail-grid">
        <div className="detail-main">
          {/* progress */}
          <section className="card pad progress-card">
            {p.treeTarget > 0 ? (
              <>
                <div className="big-num"><b>{fmtNum(p.treesPlanted)}</b><span>of {fmtNum(p.treeTarget)} trees planted · {pct(p.treesPlanted, p.treeTarget)}%</span></div>
                <Progress value={p.treesPlanted} max={p.treeTarget} label="Planting progress" />
              </>
            ) : (
              <div className="big-num"><b>{p.contributions.length}</b><span>logged contributions · this project is not measured in trees</span></div>
            )}
            {totals.length > 0 && (
              <div className="totals">
                {totals.map((x) => <div key={x.t}><b>{fmtNum(x.sum)}</b><span>{x.t.toLowerCase().replace(/^monitoring visit$/, x.sum === 1 ? 'monitoring visit' : 'monitoring visits')}</span></div>)}
              </div>
            )}
          </section>

          <section className="block">
            <h2 className="h-sm">About the project</h2>
            <p className="prose">{p.description}</p>
          </section>

          {/* contribution log */}
          <section className="block">
            <div className="block-head">
              <h2 className="h-sm">Contribution log</h2>
              <button className="btn primary small" onClick={() => setOpen((o) => !o)} aria-expanded={open}><HandHeart size={16} /> Log a contribution</button>
            </div>
            {open && (
              <form className="card pad contrib-form" onSubmit={submit}>
                <div className="form-grid">
                  <label className="field">Who contributed
                    <input required value={form.contributor} onChange={(e) => setForm({ ...form, contributor: e.target.value })} placeholder="Person or group (use a fictional name)" />
                  </label>
                  <label className="field">Type
                    <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as ContributionType })}>
                      {CONTRIBUTION_TYPES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </label>
                  <label className="field">Amount ({UNIT[form.type][1]})
                    <input required type="number" min={1} step={1} inputMode="numeric" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                  </label>
                  <label className="field">Note (optional)
                    <input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="e.g. planted on the north slope" />
                  </label>
                </div>
                <p className="meta" style={{ marginTop: 12 }}>Saved in this browser only. In a real deployment the project steward would confirm it before it is published.</p>
                <div className="btn-row" style={{ marginTop: 14 }}>
                  <button className="btn primary" type="submit">Add to log</button>
                  <button className="btn" type="button" onClick={() => setOpen(false)}>Cancel</button>
                </div>
              </form>
            )}
            {p.contributions.length ? (
              <div className="table-wrap card">
                <table>
                  <thead><tr><th>Date</th><th>Contributor</th><th>Type</th><th className="num">Amount</th></tr></thead>
                  <tbody>
                    {p.contributions.map((c) => (
                      <tr key={c.id}>
                        <td style={{ whiteSpace: 'nowrap' }}>{fmtDate(c.date)}</td>
                        <td>{c.contributor}{c.note && <div className="meta">{c.note}</div>}</td>
                        <td>{c.type}</td>
                        <td className="num" style={{ whiteSpace: 'nowrap' }}>{fmtNum(c.amount)} {unit(c.type, c.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <div className="empty card">No contributions logged yet. Be the first.</div>}
          </section>

          {/* tagged trees */}
          <section className="block">
            <div className="block-head">
              <h2 className="h-sm">Trees with a QR identity</h2>
              <span className="meta">{tagged.length} tagged</span>
            </div>
            {tagged.length ? (
              <div className="tree-mini-grid">
                {tagged.map((t) => {
                  const sp = speciesById(t.speciesId);
                  const last = t.monitoring[t.monitoring.length - 1];
                  return (
                    <Link key={t.id} to={`/trees/${t.id}`} className="card tree-mini">
                      <span className="tag-id">{t.id}</span>
                      <b>{sp?.common}</b>
                      <span className="meta">{last.heightCm} cm · {fmtDate(last.date)}</span>
                      <HealthBadge health={last.health} />
                    </Link>
                  );
                })}
              </div>
            ) : <div className="empty card">No individual trees tagged in this project yet.</div>}
          </section>

          {/* updates */}
          {p.updates.length > 0 && (
            <section className="block">
              <h2 className="h-sm">Updates</h2>
              <ol className="timeline">
                {p.updates.map((u) => (
                  <li key={u.date + u.title}>
                    <span className="meta">{fmtDate(u.date)}</span>
                    <b>{u.title}</b>
                    <p>{u.body}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        <aside className="detail-side">
          <div className="card side-card">
            <Suspense fallback={<div className="map-box" style={{ height: 240 }} />}>
              <MapView label={`Location of ${p.name}`} height={240} focus={{ lat: p.lat, lng: p.lng, zoom: 8 }}
                points={[{ id: p.id, lat: p.lat, lng: p.lng, label: p.name, category: p.category }]} />
            </Suspense>
            <dl className="facts">
              <div><dt><MapPin size={16} /> Location</dt><dd>{p.area}, {p.region}</dd></div>
              <div><dt><CalendarDays size={16} /> Start</dt><dd>{fmtDate(p.startDate)}</dd></div>
              <div><dt><Users size={16} /> Steward</dt><dd>{p.steward}</dd></div>
              {p.hectares > 0 && <div><dt><Ruler size={16} /> Area</dt><dd>{p.hectares} ha</dd></div>}
              {p.treeTarget > 0 && <div><dt><Sprout size={16} /> Target</dt><dd>{fmtNum(p.treeTarget)} trees</dd></div>}
            </dl>
            <Link className="btn" to={`/map?project=${p.id}`} style={{ margin: '0 18px 18px' }}><MapPin size={16} /> Show on climate map</Link>
          </div>
          <p className="meta side-note">Illustrative record. The steward and all figures are fictional.</p>
        </aside>
      </div>
    </div>
  );
}
