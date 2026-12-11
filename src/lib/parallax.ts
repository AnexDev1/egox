import { useEffect, useRef } from 'react';

// Scroll parallax for one element. It shifts by `speed` × how far its
// container is from the middle of the screen (or from the top of the page
// with anchor 'top', for the hero). Positive speed moves it a little faster
// than the page, so it feels closer; negative, slower, so it feels further.
// Measures the parent, not the element, so its own transform never feeds
// back. Off with prefers-reduced-motion.
export function useParallax<T extends HTMLElement>(speed: number, opts: { fadeOut?: boolean; anchor?: 'center' | 'top' } = {}) {
  const ref = useRef<T>(null);
  const { fadeOut = false, anchor = 'center' } = opts;
  useEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      // The hero stacks on phones, so its parallax only runs on wide screens.
      if (anchor === 'top' && window.innerWidth <= 860) { el.style.transform = ''; el.style.opacity = ''; return; }
      const r = parent.getBoundingClientRect();
      const offset = anchor === 'top' ? -window.scrollY : r.top + r.height / 2 - window.innerHeight / 2;
      el.style.transform = `translate3d(0, ${(offset * speed).toFixed(1)}px, 0)`;
      if (fadeOut) el.style.opacity = String(Math.max(0, Math.min(1, 1 - (window.scrollY / r.height) * 0.75)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, [speed, fadeOut, anchor]);
  return ref;
}
