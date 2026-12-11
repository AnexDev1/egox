import { lazy, Suspense, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, Fingerprint, Map, MessageCircle, QrCode as QrIcon, Sprout, Users } from 'lucide-react';
import QrCode from '../components/QrCode';
import Ridges from '../components/Ridges';
import { ProjectCard } from '../components/ui';
import { speciesById } from '../data/species';
import { fmtNum } from '../lib/format';
import { treeUrl } from '../lib/qr';
import { useParallax } from '../lib/parallax';
import { isSeedTree, useDemo } from '../lib/store';

// Three.js is loaded on its own, after the page text, so the hero copy shows at once.
const Hero3D = lazy(() => import('../components/Hero3D'));

export default function Home() {
  const { projects, trees } = useDemo();
  const heroText = useParallax<HTMLDivElement>(0.22, { anchor: 'top', fadeOut: true });
  const tagCard = useParallax<HTMLAnchorElement>(-0.07);
  const closing = useParallax<HTMLDivElement>(-0.12);

  const stats = useMemo(() => ({
    projects: projects.length,
    planted: projects.reduce((a, p) => a + p.treesPlanted, 0),
    tagged: trees.length,
    regions: new Set(projects.map((p) => p.region)).size,
  }), [projects, trees]);

  const featured = useMemo(() => projects.filter((p) => p.status === 'Active').slice(0, 3), [projects]);
  const sample = trees.find((t) => t.id === 'EGX-T-0001') ?? trees[0];
  const sampleSpecies = sample ? speciesById(sample.speciesId) : undefined;
  const sampleLast = sample?.monitoring[sample.monitoring.length - 1];

  return (
    <>
      {/* ---------- hero ---------- */}
      <section className="hero">
        <Suspense fallback={<div className="hero-3d" />}>
          <Hero3D projects={projects} />
        </Suspense>
        <div className="wrap hero-inner">
          <div className="hero-text" ref={heroText}>
            <h1>Climate action in Ethiopia, <span className="hl">visible and traceable.</span></h1>
            <p className="hero-lede">
              Discover environmental projects across the country, follow every tree from seedling to forest, and learn what works where you live.
            </p>
            <div className="btn-row">
              <Link className="btn sun" to="/projects">Explore projects <ArrowRight size={18} /></Link>
              <Link className="btn ghost-light" to="/map"><Map size={18} /> Open the climate map</Link>
            </div>
            <p className="hero-hint">Point at a pin on the model to preview a project.</p>
          </div>
        </div>
        <div className="wrap hero-foot">
          <dl className="hero-stats">
            <div><dt>Projects</dt><dd>{stats.projects}</dd></div>
            <div><dt>Trees recorded</dt><dd>{fmtNum(stats.planted)}</dd></div>
            <div><dt>Trees with QR identity</dt><dd>{stats.tagged}</dd></div>
            <div><dt>Regions</dt><dd>{stats.regions}</dd></div>
          </dl>
          <p className="hero-note">Sample figures from fictional demo records.</p>
        </div>
      </section>
      <Ridges />

      {/* ---------- mission ---------- */}
      <section className="band tint mission">
        <div className="wrap">
          <div className="mission-head">
            <h2>A lot of good work is happening. Most of it is hard to see.</h2>
            <p className="lede">
              Trees are planted, terraces built and wetlands protected every rainy season, but records sit in notebooks and phones. E-GOX puts that work in one open place, designed for Ethiopia first and ready to adapt anywhere.
            </p>
          </div>
          <div className="grid-3 pillars">
            <article>
              <span className="pillar-icon"><Eye size={22} /></span>
              <h3>Visible</h3>
              <p>Every project on one map, with its category, location and status, so anyone can see what is happening near them.</p>
              <Link to="/map">Open the map <ArrowRight size={16} /></Link>
            </article>
            <article>
              <span className="pillar-icon"><MessageCircle size={22} /></span>
              <h3>Accessible</h3>
              <p>Plain-language answers to climate questions, with the source shown every time, and local tree names in Amharic.</p>
              <Link to="/assistant">Ask the assistant <ArrowRight size={16} /></Link>
            </article>
            <article>
              <span className="pillar-icon"><Fingerprint size={22} /></span>
              <h3>Traceable</h3>
              <p>Each tree carries a QR identity and a monitoring log where every visit is fingerprinted, so history can't be quietly rewritten.</p>
              <Link to="/trees">Browse the registry <ArrowRight size={16} /></Link>
            </article>
          </div>
        </div>
      </section>

      {/* ---------- featured initiatives ---------- */}
      <section className="band">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2>Active initiatives</h2>
              <p className="lede">A few of the sample projects planting and restoring right now.</p>
            </div>
            <Link className="btn" to="/projects">See all {projects.length} projects <ArrowRight size={18} /></Link>
          </div>
          <div className="grid-3">{featured.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
        </div>
      </section>

      {/* ---------- tree identity ---------- */}
      {sample && sampleSpecies && sampleLast && (
        <section className="band identity">
          <div className="wrap identity-grid">
            <div>
              <h2>Every tree gets an identity.</h2>
              <p className="lede" style={{ marginTop: 14 }}>
                A weatherproof tag with a QR code goes on each tree. Scan it and you see what it is, who planted it, where, and how it has grown since.
              </p>
              <ol className="steps">
                <li><Sprout size={20} /><div><b>Plant and tag.</b> The tree is registered with species, place and contributor.</div></li>
                <li><Users size={20} /><div><b>Visit and record.</b> Volunteers log height and health on each check.</div></li>
                <li><QrIcon size={20} /><div><b>Scan and trust.</b> Anyone can see the full, fingerprinted history.</div></li>
              </ol>
            </div>
            <Link ref={tagCard} to={`/trees/${sample.id}`} className="tag-card card" aria-label={`Open tree profile ${sample.id}`}>
              <div className="tag-top">
                <QrCode text={treeUrl(sample, !isSeedTree(sample.id))} label={`QR code for tree ${sample.id}`} size={150} />
                <div>
                  <span className="tag-id">{sample.id}</span>
                  <h3>{sampleSpecies.common}</h3>
                  <p className="am">{sampleSpecies.amharic}</p>
                  <p className="meta"><i>{sampleSpecies.scientific}</i></p>
                </div>
              </div>
              <dl className="tag-facts">
                <div><dt>Planted</dt><dd>{sample.plantedOn}</dd></div>
                <div><dt>Height now</dt><dd>{sampleLast.heightCm} cm</dd></div>
                <div><dt>Checks</dt><dd>{sample.monitoring.length}</dd></div>
              </dl>
              <span className="tag-cta">Scan with your phone, or tap to open <ArrowRight size={16} /></span>
            </Link>
          </div>
        </section>
      )}

      {/* ---------- tools ---------- */}
      <section className="band tint">
        <div className="wrap">
          <div className="section-head"><h2>Three ways in</h2></div>
          <div className="grid-3 tools">
            <Link to="/map" className="card tool">
              <Map size={26} /><h3>Climate map</h3>
              <p>Projects across Ethiopia, coloured by type. Filter by category and status, then open any marker.</p>
            </Link>
            <Link to="/assistant" className="card tool">
              <MessageCircle size={26} /><h3>Climate assistant</h3>
              <p>Ask about planting seasons, native trees, soil or the projects themselves. Every answer shows its source.</p>
            </Link>
            <Link to="/dashboard" className="card tool">
              <Sprout size={26} /><h3>Management dashboard</h3>
              <p>Create and edit projects and trees, update status and record monitoring visits.</p>
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- closing ---------- */}
      <section className="band closing">
        <div className="wrap closing-inner" ref={closing}>
          <h2>Plant something you can follow.</h2>
          <p className="lede">Pick a project near you, log your contribution and watch it grow on the record.</p>
          <div className="btn-row" style={{ justifyContent: 'center' }}>
            <Link className="btn sun" to="/projects">Find a project <ArrowRight size={18} /></Link>
            <Link className="btn ghost-light" to="/trees">Browse trees</Link>
          </div>
        </div>
      </section>
    </>
  );
}
