import QRCode from 'qrcode';
import type { Tree } from '../data/types';

// ------------------------------------------------------------------
// Tree identity links.
// Seed trees exist in every browser, so their QR holds a short link.
// Trees created in the dashboard live only in the creator's browser, so
// their QR also carries a compact copy of the record (the "d" parameter).
// Any phone can scan it and see the profile without a server.
// ------------------------------------------------------------------

const base = () => `${window.location.origin}${window.location.pathname}`;

function encode(obj: unknown) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeTree(d: string): Tree | null {
  try {
    const bin = atob(d.replace(/-/g, '+').replace(/_/g, '/'));
    const json = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
    const t = JSON.parse(json) as Tree;
    return t && typeof t.id === 'string' && Array.isArray(t.monitoring) ? t : null;
  } catch {
    return null;
  }
}

export function treeUrl(tree: Tree, selfContained: boolean) {
  const path = `${base()}#/trees/${encodeURIComponent(tree.id)}`;
  if (!selfContained) return path;
  // Keep only the latest 4 readings so the QR stays easy to scan.
  const slim = { ...tree, monitoring: tree.monitoring.slice(-4) };
  return `${path}?d=${encode(slim)}`;
}

export function qrSvg(text: string) {
  return QRCode.toString(text, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0b2418', light: '#ffffff' } });
}

export function qrPng(text: string) {
  return QRCode.toDataURL(text, { margin: 2, width: 720, errorCorrectionLevel: 'M', color: { dark: '#0b2418', light: '#ffffff' } });
}
