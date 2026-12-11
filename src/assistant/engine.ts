import type { DemoState } from '../data/types';
import { CATEGORIES, PROJECT_STATUSES } from '../data/types';
import { speciesById } from '../data/species';
import { fmtNum } from '../lib/format';
import { KB_NAME, KNOWLEDGE, type KnowledgeCard } from './knowledge';

// ------------------------------------------------------------------
// Demo climate assistant (no AI model, no API key).
// 1. Questions about the demo records (projects, trees) are answered
//    from the live local store.
// 2. Other questions are matched to the sample knowledge base with a
//    small BM25-style keyword scorer.
// 3. If nothing scores high enough, it says it doesn't know.
// The same `answer()` contract could later be backed by a real LLM with
// retrieval, without changing the chat UI.
// ------------------------------------------------------------------

export interface Source {
  label: string;
  detail: string;
}

export interface Answer {
  text: string;
  sources: Source[];
  link?: { label: string; to: string };
  known: boolean;
  items?: { label: string; to: string; meta: string }[];
}

const STOP = new Set('a an the is are was were be to of in on at for and or with what which how where who do does did can could should would i you me my we our it its this that these those about tell please there any some much many'.split(' '));

const stem = (w: string) => w.replace(/(ing|ed|es|s)$/, '').replace(/(.)\1$/, '$1');
const tokens = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w)).map(stem);

// Pre-compute document term frequencies (title and keywords weigh more).
const docs = KNOWLEDGE.map((card) => {
  const tf = new Map<string, number>();
  const add = (text: string, w: number) => tokens(text).forEach((t) => tf.set(t, (tf.get(t) ?? 0) + w));
  add(card.title, 3);
  add(card.keywords.join(' '), 3);
  add(card.answer, 1);
  const len = [...tf.values()].reduce((a, b) => a + b, 0);
  const keys = new Set([...tokens(card.title), ...tokens(card.keywords.join(' '))]);
  return { card, tf, len, keys, phrases: card.keywords.filter((k) => k.includes(' ')) };
});
const avgLen = docs.reduce((a, d) => a + d.len, 0) / docs.length;
const df = new Map<string, number>();
docs.forEach((d) => d.tf.forEach((_, t) => df.set(t, (df.get(t) ?? 0) + 1)));

function score(query: string) {
  const q = tokens(query);
  const lower = query.toLowerCase();
  return docs
    .map((d) => {
      let s = 0;
      let matched = 0;
      for (const t of q) {
        const f = d.tf.get(t);
        if (!f) continue;
        matched++;
        if (d.keys.has(t)) s += 1.2; // a direct keyword hit counts extra
        const idf = Math.log(1 + (docs.length - (df.get(t) ?? 0) + 0.5) / ((df.get(t) ?? 0) + 0.5));
        s += idf * ((f * 2.2) / (f + 1.2 * (0.25 + 0.75 * (d.len / avgLen))));
      }
      for (const p of d.phrases) if (lower.includes(p)) { s += 2.5; matched = q.length; }
      return { card: d.card, s, coverage: q.length ? matched / q.length : 0 };
    })
    .sort((a, b) => b.s - a.s);
}

const kbSource = (c: KnowledgeCard): Source => ({ label: `${KB_NAME}, card ${c.id}`, detail: c.title });
const recordsSource: Source = { label: 'E-GOX demo records', detail: 'Live from the local demo store (fictional data)' };

export const SUGGESTIONS = [
  'When is the best time to plant trees in Ethiopia?',
  'Why plant native species?',
  'Which projects are in Amhara?',
  'How many trees have been planted?',
  'How do tree QR codes work?',
  'What are church forests?',
];

// ---------- answers from the demo records ----------
function fromRecords(query: string, state: DemoState): Answer | null {
  const q = query.toLowerCase();

  const idMatch = q.match(/egx-t-\d{4}/);
  if (idMatch) {
    const tree = state.trees.find((t) => t.id.toLowerCase() === idMatch[0]);
    if (!tree) return { text: `I couldn't find a tree with the ID ${idMatch[0].toUpperCase()} in the demo records.`, sources: [recordsSource], known: false };
    const sp = speciesById(tree.speciesId);
    const last = tree.monitoring[tree.monitoring.length - 1];
    return {
      text: `${tree.id} is a ${sp?.common ?? 'tree'} (${sp?.scientific ?? 'unknown species'}) planted on ${tree.plantedOn} at ${tree.place}. At its last check it was ${last.heightCm} cm tall and marked "${last.health}".`,
      sources: [recordsSource], known: true, link: { label: 'Open tree profile', to: `/trees/${tree.id}` },
    };
  }

  const aboutProjects = /\bprojects?\b|\binitiatives?\b|\bwhere\b/.test(q);
  const aboutCount = /how many|total|number of|count/.test(q) && /tree|seedling|planted/.test(q);

  if (aboutCount) {
    const planted = state.projects.reduce((a, p) => a + p.treesPlanted, 0);
    const active = state.projects.filter((p) => p.status === 'Active').length;
    return {
      text: `Across the ${state.projects.length} demo projects, ${fmtNum(planted)} trees are recorded as planted, and ${state.trees.length} individual trees have their own QR identity. ${active} projects are currently active. These are fictional demo figures, not national statistics.`,
      sources: [recordsSource], known: true, link: { label: 'Open the dashboard', to: '/dashboard' },
    };
  }

  if (!aboutProjects) return null;

  const places = [...new Set(state.projects.flatMap((p) => [p.region, ...p.area.split(/[ ,]+/)]))].filter((w) => w.length > 3);
  const place = places.find((p) => q.includes(p.toLowerCase()));
  const category = CATEGORIES.find((c) => q.includes(c.toLowerCase()) || q.includes(c.toLowerCase().split(' ')[0]));
  const status = PROJECT_STATUSES.find((s) => q.includes(s.toLowerCase()));
  if (!place && !category && !status) return null;

  const hits = state.projects.filter(
    (p) =>
      (!place || p.region === place || p.area.includes(place)) &&
      (!category || p.category === category) &&
      (!status || p.status === status),
  );
  const noun = hits.length === 1 ? 'project' : 'projects';
  const what = [status?.toLowerCase(), category?.toLowerCase(), noun, place ? `in ${place}` : ''].filter(Boolean).join(' ');
  if (!hits.length) return { text: `There are no ${what.replace(/^project\b|\bproject\b/, 'projects')} in the demo records right now.`, sources: [recordsSource], known: true, link: { label: 'See all projects', to: '/projects' } };
  return {
    text: `I found ${hits.length} ${what} in the demo records:`,
    items: hits.map((p) => ({ label: p.name, to: `/projects/${p.id}`, meta: `${p.status} · ${p.area}` })),
    sources: [recordsSource], known: true,
  };
}

// ---------- main entry ----------
export function answer(query: string, state: DemoState): Answer {
  const q = query.trim();
  if (!q) return { text: 'Ask me anything about trees, soil, water or the projects on E-GOX.', sources: [], known: true };

  if (/^(hi|hello|hey|selam|salam|good (morning|afternoon|evening))\b/i.test(q) && q.split(/\s+/).length <= 3) {
    return { text: 'Selam! I can answer questions from a small sample climate knowledge base and from the demo project records. Try one of the suggestions below.', sources: [], known: true };
  }

  const fromData = fromRecords(q, state);
  if (fromData) return fromData;

  const ranked = score(q);
  const best = ranked[0];
  // Unknown if the best card scores low, or matches less than half the question's words.
  if (!best || best.s < 1.6 || best.coverage < 0.5) {
    return {
      text: "I don't know that one. My answers come only from a small sample knowledge base, and I'd rather say so than guess. You could try asking about planting seasons, native trees, soil erosion, carbon, wetlands or the demo projects.",
      sources: [], known: false,
    };
  }
  const sources = [kbSource(best.card)];
  const second = ranked[1];
  if (second && second.s > best.s * 0.7 && second.s > 2.5) sources.push(kbSource(second.card));
  return { text: best.card.answer, sources, link: best.card.link, known: true };
}
