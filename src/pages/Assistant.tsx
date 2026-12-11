import { BookOpen, ShieldCheck } from 'lucide-react';
import ChatPanel from '../components/ChatPanel';
import { KB_NAME, KNOWLEDGE } from '../assistant/knowledge';

export default function Assistant() {
  return (
    <div className="wrap assistant-page">
      <header className="page-head">
        <h1>Climate assistant</h1>
        <p className="lede">Plain answers to climate questions, with the source shown every time. This is a demo assistant: it answers from the sample cards listed here and from the demo project records, and says so when it doesn't know.</p>
      </header>
      <div className="assistant-grid">
        <div className="card assistant-chat"><ChatPanel /></div>
        <aside className="kb card pad">
          <h2 className="h-sm"><BookOpen size={18} /> What it knows</h2>
          <p className="meta">{KB_NAME}: {KNOWLEDGE.length} short cards written for this prototype, plus the live demo records. Not an official or verified source.</p>
          <ul className="kb-list">
            {KNOWLEDGE.map((k) => <li key={k.id}><span className="kb-id">{k.id}</span>{k.title}</li>)}
            <li><span className="kb-id">DATA</span>Demo projects and trees (counts, places, tree IDs)</li>
          </ul>
          <p className="kb-note"><ShieldCheck size={16} /> No AI model or API key is used. Questions never leave your browser.</p>
        </aside>
      </div>
    </div>
  );
}
