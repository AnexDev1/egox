import type { MonitoringEntry } from '../data/types';

// ------------------------------------------------------------------
// Tamper-evident monitoring log (demo).
// Each entry's fingerprint is SHA-256(previous fingerprint + entry).
// Editing any past entry changes every fingerprint after it, so a
// reader can see the history was not quietly rewritten.
// This is a demonstration of the idea, not a blockchain or a certificate.
// ------------------------------------------------------------------

async function sha256(text: string) {
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback for non-secure contexts (plain http on a LAN): FNV-1a, clearly weaker.
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16).padStart(8, '0').repeat(8);
}

export async function chainFingerprints(treeId: string, entries: MonitoringEntry[]) {
  const out: string[] = [];
  let prev = treeId;
  for (const e of entries) {
    prev = await sha256(prev + '|' + JSON.stringify([e.date, e.heightCm, e.health, e.note, e.by]));
    out.push(prev);
  }
  return out;
}
