import { useEffect, useRef } from 'react';

// Parallax highland ridges: three layered silhouettes that slide at
// different speeds as the page scrolls. Purely decorative.
export default function Ridges() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = (window.innerHeight - r.top) / (window.innerHeight + r.height); // 0..1 while on screen
      el.style.setProperty('--p', String(Math.max(0, Math.min(1, p))));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, []);

  // Daisies (Adey Abeba) dotted along the front ridge.
  const daisies = Array.from({ length: 14 }, (_, i) => ({ x: 40 + i * 104 + (i % 3) * 17, y: 128 + ((i * 37) % 22) }));

  return (
    <div className="ridges" ref={ref} aria-hidden>
      <svg className="r1" viewBox="0 0 1440 180" preserveAspectRatio="none"><path d="M0 120 C180 40 300 70 420 60 S700 10 860 50 1160 30 1300 70 1440 40 1440 40 V180 H0Z" fill="#1d5d40" /></svg>
      <svg className="r2" viewBox="0 0 1440 180" preserveAspectRatio="none"><path d="M0 140 C160 90 280 110 400 95 S640 60 820 100 1080 70 1240 105 1440 80 1440 80 V180 H0Z" fill="#2f7d4f" /></svg>
      <svg className="r3" viewBox="0 0 1440 180" preserveAspectRatio="none">
        <path d="M0 160 C200 120 360 150 520 135 S820 110 1000 140 1260 120 1440 135 V180 H0Z" fill="#f4f8f5" />
        {daisies.map((d, i) => (
          <g key={i} transform={`translate(${d.x} ${d.y})`}>
            <circle r="5" fill="#f3c845" /><circle r="2" fill="#8a5a2b" />
          </g>
        ))}
      </svg>
    </div>
  );
}
