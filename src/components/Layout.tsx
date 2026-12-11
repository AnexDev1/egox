import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, MessageCircle, X } from 'lucide-react';
import ChatPanel from './ChatPanel';
import { Toaster } from './ui';

const LINKS = [
  { to: '/projects', label: 'Projects' },
  { to: '/map', label: 'Climate map' },
  { to: '/trees', label: 'Tree registry' },
  { to: '/assistant', label: 'Assistant' },
  { to: '/dashboard', label: 'Dashboard' },
];

export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <span className="brand-mark" style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62}>
        <path d="M12 2.5c-3.6 3.2-5.3 6.2-5.3 9a5.3 5.3 0 0 0 10.6 0c0-2.8-1.7-5.8-5.3-9z" fill="#5fd38a" />
        <rect x="11.1" y="13" width="1.8" height="8.5" rx=".9" fill="#f3c845" />
      </svg>
    </span>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  const [chat, setChat] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { setMenu(false); setChat(false); }, [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setChat(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <a href="#main" className="sr-skip">Skip to content</a>
      <div className="demo-banner">
        <b>Prototype</b> · All projects, people and figures are fictional samples, not official or verified records.
      </div>
      <header className="nav">
        <div className="wrap">
          <Link to="/" className="brand" aria-label="E-GOX home">
            <BrandMark />
            <span>E-GOX<small>Ethiopia Green Opportunity Exchange</small></span>
          </Link>
          <nav className={`nav-links${menu ? ' open' : ''}`} aria-label="Main">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'active' : '')}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <button className="icon-btn nav-toggle" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu(!menu)}>
            {menu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <main id="main">{children}</main>

      <footer className="footer">
        <div className="wrap">
          <div className="cols">
            <div>
              <Link to="/" className="brand" style={{ color: '#fff' }}>
                <BrandMark /> <span>E-GOX</span>
              </Link>
              <p style={{ marginTop: 14, maxWidth: '44ch' }}>
                Making environmental action in Ethiopia visible, accessible and traceable. Designed for Ethiopia first, ready to adapt anywhere.
              </p>
            </div>
            <div>
              <h4>Explore</h4>
              {LINKS.slice(0, 3).map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}
            </div>
            <div>
              <h4>Tools</h4>
              {LINKS.slice(3).map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}
            </div>
          </div>
          <p className="fine">
            Assessment prototype for the AY Labs E-GOX demo challenge. All records are illustrative; no institutional endorsement is claimed. Map outline from Natural Earth (public domain).
          </p>
        </div>
      </footer>

      {pathname !== '/assistant' && pathname !== '/map' && !chat && (
        <button className="fab" onClick={() => setChat(true)} aria-label="Ask the climate assistant">
          <MessageCircle size={20} /> <span>Ask E-GOX</span>
        </button>
      )}
      {chat && (
        <>
          <div className="drawer-back" onClick={() => setChat(false)} />
          <div className="drawer card" role="dialog" aria-modal="true" aria-label="Climate assistant">
            <div className="drawer-head">
              <h3 style={{ fontSize: 17 }}>Climate assistant</h3>
              <button className="icon-btn" onClick={() => setChat(false)} aria-label="Close assistant"><X size={18} /></button>
            </div>
            <ChatPanel compact />
          </div>
        </>
      )}
      <Toaster />
    </>
  );
}
