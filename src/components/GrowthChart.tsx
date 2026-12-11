import { useEffect, useRef, useState } from 'react';
import type { MonitoringEntry } from '../data/types';
import { fmtDate } from '../lib/format';

const ms = (iso: string) => new Date(iso + 'T00:00:00').getTime();

/** Height over time, drawn at the container's real pixel size. */
export default function GrowthChart({ entries }: { entries: MonitoringEntry[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(560);
  useEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  const H = 200;
  const m = { l: 44, r: 16, t: 18, b: 30 };
  const pts = entries.filter((e) => e.health !== 'Lost' || e.heightCm > 0);
  if (pts.length < 2) {
    return <div ref={box} className="chart-empty meta">Growth chart appears after the second monitoring visit.</div>;
  }
  const t0 = ms(pts[0].date), t1 = ms(pts[pts.length - 1].date);
  const maxH = Math.max(...pts.map((p) => p.heightCm));
  const top = Math.ceil((maxH * 1.15) / 20) * 20;
  const x = (iso: string) => m.l + ((ms(iso) - t0) / Math.max(1, t1 - t0)) * (w - m.l - m.r);
  const y = (h: number) => m.t + (1 - h / top) * (H - m.t - m.b);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.date).toFixed(1)},${y(p.heightCm).toFixed(1)}`).join('');
  const area = `${line}L${x(pts[pts.length - 1].date).toFixed(1)},${y(0)}L${x(pts[0].date).toFixed(1)},${y(0)}Z`;
  const ticks = [0, top / 2, top];
  const last = pts[pts.length - 1];

  return (
    <div ref={box} className="chart">
      <svg width={w} height={H} role="img" aria-label={`Height grew from ${pts[0].heightCm} cm to ${last.heightCm} cm between ${fmtDate(pts[0].date)} and ${fmtDate(last.date)}`}>
        <defs>
          <linearGradient id="gfill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#5fd38a" stopOpacity="0.45" />
            <stop offset="1" stopColor="#5fd38a" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={w - m.r} y1={y(t)} y2={y(t)} stroke="#dde7e1" />
            <text x={m.l - 8} y={y(t) + 4} textAnchor="end" fontSize="12" fill="#4f6158">{t}</text>
          </g>
        ))}
        <text x={m.l - 8} y={m.t - 6} textAnchor="end" fontSize="11" fill="#4f6158">cm</text>
        <path d={area} fill="url(#gfill)" />
        <path d={line} fill="none" stroke="#145236" strokeWidth="2.5" strokeLinejoin="round" />
        {pts.map((p) => (
          <circle key={p.date} cx={x(p.date)} cy={y(p.heightCm)} r="4.5" fill="#fff" stroke={p.health === 'Healthy' ? '#145236' : '#b5562d'} strokeWidth="2.5">
            <title>{`${fmtDate(p.date)}: ${p.heightCm} cm, ${p.health}`}</title>
          </circle>
        ))}
        <text x={m.l} y={H - 8} fontSize="12" fill="#4f6158">{fmtDate(pts[0].date)}</text>
        <text x={w - m.r} y={H - 8} fontSize="12" fill="#4f6158" textAnchor="end">{fmtDate(last.date)}</text>
        <text x={Math.min(x(last.date), w - m.r) - 8} y={y(last.heightCm) - 10} fontSize="13" fontWeight="700" fill="#08261b" textAnchor="end" style={{ paintOrder: 'stroke', stroke: '#fff', strokeWidth: 4 }}>{last.heightCm} cm</text>
      </svg>
    </div>
  );
}
