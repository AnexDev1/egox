import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ScanLine, Search } from 'lucide-react';
import { HealthBadge } from '../components/ui';
import { SPECIES, speciesById } from '../data/species';
import { TREE_HEALTH } from '../data/types';
import { fmtDate } from '../lib/format';
import { useDemo } from '../lib/store';

export default function Trees() {
  const { trees, projects } = useDemo();
  const navigate = useNavigate();
  const [lookup, setLookup] = useState('');
  const [species, setSpecies] = useState('');
  const [health, setHealth] = useState('');
  const [error, setError] = useState('');

  const list = useMemo(() => trees.filter((t) => {
    const last = t.monitoring[t.monitoring.length - 1];
    return (!species || t.speciesId === species) && (!health || last.health === health);
  }), [trees, species, health]);

  function go(e: FormEvent) {
    e.preventDefault();
    const raw = lookup.trim().toUpperCase();
    const id = /^\d+$/.test(raw) ? `EGX-T-${raw.padStart(4, '0')}` : raw;
    if (trees.some((t) => t.id === id)) navigate(`/trees/${id}`);
    else setError(`No tree with ID ${id || '(empty)'} in this demo.`);
  }

  return (
    <div className="wrap">
      <header className="page-head">
        <h1>Tree registry</h1>
        <p className="lede">Every tagged tree has an ID and a QR code. Scan a tag with your phone camera, or type its ID here.</p>
      </header>

      <form className="lookup card" onSubmit={go}>
        <ScanLine size={22} aria-hidden />
        <label className="sr-only" htmlFor="tree-id">Tree ID</label>
        <input id="tree-id" value={lookup} onChange={(e) => { setLookup(e.target.value); setError(''); }} placeholder="Tree ID, e.g. EGX-T-0004 or just 4" />
        <button className="btn primary" type="submit"><Search size={16} /> Find tree</button>
      </form>
      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="list-bar">
        <span className="meta">{list.length} of {trees.length} trees</span>
        <div className="btn-row">
          <select aria-label="Filter by species" value={species} onChange={(e) => setSpecies(e.target.value)}>
            <option value="">All species</option>
            {SPECIES.filter((s) => trees.some((t) => t.speciesId === s.id)).map((s) => <option key={s.id} value={s.id}>{s.common}</option>)}
          </select>
          <select aria-label="Filter by health" value={health} onChange={(e) => setHealth(e.target.value)}>
            <option value="">Any health</option>
            {TREE_HEALTH.map((h) => <option key={h}>{h}</option>)}
          </select>
        </div>
      </div>

      <div className="tree-grid">
        {list.map((t) => {
          const sp = speciesById(t.speciesId);
          const last = t.monitoring[t.monitoring.length - 1];
          const proj = projects.find((p) => p.id === t.projectId);
          return (
            <Link key={t.id} to={`/trees/${t.id}`} className="card tree-card">
              <div className="tree-card-top">
                <span className="tag-id">{t.id}</span>
                <HealthBadge health={last.health} />
              </div>
              <h3>{sp?.common}</h3>
              <p className="tree-names"><span className="am">{sp?.amharic}</span> · <i>{sp?.scientific}</i></p>
              <dl className="mini-facts">
                <div><dt>Height</dt><dd>{last.heightCm} cm</dd></div>
                <div><dt>Planted</dt><dd>{fmtDate(t.plantedOn)}</dd></div>
                <div><dt>Visits</dt><dd>{t.monitoring.length}</dd></div>
              </dl>
              <span className="meta">{proj?.name ?? t.place}</span>
            </Link>
          );
        })}
        {!list.length && <div className="empty card">No trees match these filters.</div>}
      </div>
    </div>
  );
}
