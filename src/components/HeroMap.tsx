import { useMemo, useState } from 'react';
import type { Project } from '../data/types';
import { CATEGORY_COLOR } from '../lib/format';
import { ETHIOPIA_RING, project } from '../lib/geo';

// ------------------------------------------------------------------
// Hero illustration: Ethiopia's real outline as a flat SVG with a dot
// for every project at its true location. Each dot is a link to the
// project. Plain SVG + CSS, so it costs nothing to render.
// ------------------------------------------------------------------

const PAD = 0.6;

export default function HeroMap({ projects }: { projects: Project[] }) {
  const [hover, setHover] = useState<string | null>(null);

  const shape = useMemo(() => {
    const pts = ETHIOPIA_RING.map(([lng, lat]) => project(lng, lat, 1));
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${(x - minX).toFixed(3)},${(maxY - y).toFixed(3)}`).join('') + 'Z';
    const toXY = (lng: number, lat: number) => { const [x, y] = project(lng, lat, 1); return [x - minX, maxY - y] as const; };
    return { d, w: maxX - minX, h: maxY - minY, toXY };
  }, []);

  const hovered = projects.find((p) => p.id === hover);
  const hp = hovered ? shape.toXY(hovered.lng, hovered.lat) : null;

  return (
    <figure className="hero-map">
      <svg viewBox={`${-PAD} ${-PAD} ${shape.w + PAD * 2} ${shape.h + PAD * 2}`} role="group" aria-label="Map of Ethiopia with sample project locations">
        <defs>
          <linearGradient id="hm-land" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2f8f5b" />
            <stop offset="1" stopColor="#1d5d40" />
          </linearGradient>
        </defs>
        <path className="hm-land" d={shape.d} fill="url(#hm-land)" />
        {projects.map((p, i) => {
          const [x, y] = shape.toXY(p.lng, p.lat);
          return (
            <a key={p.id} href={`#/projects/${p.id}`} className="hm-pin" aria-label={`${p.name}, ${p.area}`}
              onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(p.id)} onBlur={() => setHover(null)}>
              <circle className="hm-pulse" cx={x} cy={y} r={0.32} fill={CATEGORY_COLOR[p.category]} style={{ animationDelay: `${(i % 6) * 0.45}s` }} />
              <circle cx={x} cy={y} r={0.2} fill={CATEGORY_COLOR[p.category]} stroke="#fff" strokeWidth={0.07} />
              <circle cx={x} cy={y} r={0.55} fill="transparent" />
            </a>
          );
        })}
      </svg>
      {hovered && hp && (
        <figcaption className="hm-tip" style={{ left: `${((hp[0] + PAD) / (shape.w + PAD * 2)) * 100}%`, top: `${((hp[1] + PAD) / (shape.h + PAD * 2)) * 100}%` }}>
          <b>{hovered.name}</b>
          <span>{hovered.category} · {hovered.area}</span>
        </figcaption>
      )}
    </figure>
  );
}
