import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, BookOpen, CircleHelp, Sparkles } from 'lucide-react';
import { answer, SUGGESTIONS, type Answer } from '../assistant/engine';
import { getState } from '../lib/store';

interface Msg {
  id: number;
  role: 'user' | 'bot';
  text: string;
  shown: number; // characters revealed so far (typing effect)
  data?: Answer;
}

// Conversation is kept at module level so the floating drawer and the
// full assistant page share one thread during a visit.
let saved: Msg[] = [];
let nextId = 1;

export default function ChatPanel({ compact = false }: { compact?: boolean }) {
  const [msgs, setMsgs] = useState<Msg[]>(saved);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => { saved = msgs; }, [msgs]);
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  }, [msgs, thinking, reduce]);

  // Typing effect: reveal the newest bot message a few characters per frame.
  useEffect(() => {
    const last = msgs[msgs.length - 1];
    if (!last || last.role !== 'bot' || last.shown >= last.text.length) return;
    const t = window.setTimeout(() => {
      setMsgs((m) => m.map((x) => (x.id === last.id ? { ...x, shown: Math.min(x.text.length, x.shown + 6) } : x)));
    }, 16);
    return () => window.clearTimeout(t);
  }, [msgs]);

  function ask(q: string) {
    const question = q.trim();
    if (!question || thinking) return;
    setInput('');
    setMsgs((m) => [...m, { id: nextId++, role: 'user', text: question, shown: question.length }]);
    setThinking(true);
    // A short pause so the reply feels considered; answering itself is instant.
    window.setTimeout(() => {
      const a = answer(question, getState());
      setMsgs((m) => [...m, { id: nextId++, role: 'bot', text: a.text, shown: reduce ? a.text.length : 0, data: a }]);
      setThinking(false);
    }, 450);
  }

  const submit = (e: FormEvent) => { e.preventDefault(); ask(input); };

  return (
    <div className={`chat${compact ? ' compact' : ''}`}>
      <div className="chat-list" ref={listRef} aria-live="polite">
        {msgs.length === 0 && (
          <div className="chat-intro">
            <span className="chat-intro-icon"><Sparkles size={22} /></span>
            <h3>Ask about climate action in Ethiopia</h3>
            <p className="meta">
              Demo assistant. Answers come from a small <b>sample knowledge base</b> and the <b>demo project records</b>, each with its source.
              If it doesn't know, it says so.
            </p>
          </div>
        )}
        {msgs.map((m) => (
          <div key={m.id} className={`msg ${m.role}`}>
            {m.role === 'bot' && m.data && !m.data.known && <span className="msg-flag"><CircleHelp size={14} /> Outside my knowledge base</span>}
            <p>{m.text.slice(0, m.shown)}</p>
            {m.role === 'bot' && m.data && m.shown >= m.text.length && (
              <>
                {m.data.items && (
                  <ul className="msg-items">
                    {m.data.items.map((it) => (
                      <li key={it.to}><Link to={it.to}>{it.label}</Link> <span className="meta">{it.meta}</span></li>
                    ))}
                  </ul>
                )}
                {m.data.link && <Link className="btn small" to={m.data.link.to}>{m.data.link.label}</Link>}
                {m.data.sources.length > 0 && (
                  <div className="msg-sources">
                    {m.data.sources.map((s) => (
                      <span key={s.label} className="src"><BookOpen size={13} /> <b>{s.label}</b> · {s.detail}</span>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        ))}
        {thinking && <div className="msg bot typing" aria-label="Assistant is typing"><i /><i /><i /></div>}
      </div>

      <div className="chat-suggest" aria-label="Suggested questions">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" onClick={() => ask(s)} disabled={thinking}>{s}</button>
        ))}
      </div>
      <form className="chat-input" onSubmit={submit}>
        <label htmlFor={compact ? 'chat-q-drawer' : 'chat-q'} className="sr-only">Your question</label>
        <input id={compact ? 'chat-q-drawer' : 'chat-q'} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask a climate question…" autoComplete="off" />
        <button className="icon-btn send" type="submit" aria-label="Send" disabled={!input.trim() || thinking}><ArrowUp size={20} /></button>
      </form>
    </div>
  );
}
