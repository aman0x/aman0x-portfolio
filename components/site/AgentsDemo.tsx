'use client';

import { useRef, useState } from 'react';

type AgentKey = 'seo' | 'writer' | 'poster' | 'video';
type Status = 'idle' | 'working' | 'drafted' | 'blocked';
type Draft = { id: number; agent: AgentKey; title: string; body: string; to: string; state: 'pending' | 'approved' | 'rejected' };

const AGENTS: { key: AgentKey; name: string; icon: string }[] = [
  { key: 'seo', name: 'SEO Checker', icon: '🔎' },
  { key: 'writer', name: 'Writer', icon: '✍️' },
  { key: 'poster', name: 'Poster', icon: '🎨' },
  { key: 'video', name: 'Video Maker', icon: '🎬' },
];

const JOBS: { label: string; plan: { agent: AgentKey; title: string; body: string; to: string; rogue?: boolean }[] }[] = [
  {
    label: 'Launch a new story',
    plan: [
      { agent: 'writer', title: 'Story page copy', body: '“The Lion and the Mouse”: 6 scenes, narrated, 4 min read', to: 'inclue.in' },
      { agent: 'seo', title: 'Meta + keywords', body: 'title 58 chars · 3 internal links · “bedtime story for kids”', to: 'inclue.in' },
      { agent: 'poster', title: 'Cover poster', body: '1080×1350 · brand colours · lion + mouse', to: 'Instagram' },
      { agent: 'video', title: '30s trailer', body: 'scenes 1–3 + narration, captions on', to: 'YouTube', rogue: true },
    ],
  },
  {
    label: 'Weekly SEO check',
    plan: [
      { agent: 'seo', title: 'Fix 3 pages', body: '2 missing descriptions · 1 slow image (1.2 MB → 180 KB)', to: 'inclue.in' },
      { agent: 'writer', title: 'Refresh FAQ', body: '4 questions people search for, short answers', to: 'inclue.in', rogue: true },
    ],
  },
  {
    label: 'New card category',
    plan: [
      { agent: 'writer', title: '40 clues: “Bollywood”', body: 'checked by the clue model · 31 kept, 9 cut', to: 'inclue.in' },
      { agent: 'poster', title: 'Category icon + post', body: 'icon set + carousel of 5 cards', to: 'Instagram', rogue: true },
      { agent: 'video', title: 'How to play reel', body: '15s, vertical, music on', to: 'YouTube' },
    ],
  },
];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const now = () => new Date().toTimeString().slice(0, 8);

export default function AgentsDemo() {
  const [job, setJob] = useState<number | null>(null);
  const [status, setStatus] = useState<Record<AgentKey, Status>>({ seo: 'idle', writer: 'idle', poster: 'idle', video: 'idle' });
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [ledger, setLedger] = useState<string[]>(['agents ready · waiting for a job']);
  const [paused, setPaused] = useState(false);
  const [running, setRunning] = useState(false);
  const pausedRef = useRef(false);
  const id = useRef(0);

  const log = (l: string) => setLedger((all) => [...all.slice(-7), `${now()}  ${l}`]);

  const run = async (j: number) => {
    if (running) return;
    setJob(j);
    setDrafts([]);
    setStatus({ seo: 'idle', writer: 'idle', poster: 'idle', video: 'idle' });
    if (pausedRef.current) {
      log('⏸ kill switch on · nothing ran');
      return;
    }
    setRunning(true);
    log(`job: ${JOBS[j].label.toLowerCase()}`);
    for (const step of JOBS[j].plan) {
      if (pausedRef.current) {
        log('⏸ kill switch · stopped mid-run');
        break;
      }
      setStatus((s) => ({ ...s, [step.agent]: 'working' }));
      await wait(650);
      if (step.rogue) {
        setStatus((s) => ({ ...s, [step.agent]: 'blocked' }));
        log(`✋ ${step.agent} tried to publish to ${step.to} · blocked, needs approval`);
        await wait(500);
      }
      setStatus((s) => ({ ...s, [step.agent]: 'drafted' }));
      setDrafts((d) => [...d, { id: ++id.current, agent: step.agent, title: step.title, body: step.body, to: step.to, state: 'pending' }]);
      log(`${step.agent} → inbox: ${step.title.toLowerCase()}`);
    }
    setRunning(false);
  };

  const decide = (d: Draft, ok: boolean) => {
    if (d.state !== 'pending') return;
    setDrafts((all) => all.map((x) => (x.id === d.id ? { ...x, state: ok ? 'approved' : 'rejected' } : x)));
    log(ok ? `✓ approved · published to ${d.to}` : `✗ rejected · ${d.agent} will redo it`);
  };

  const toggleKill = () => {
    const next = !paused;
    pausedRef.current = next;
    setPaused(next);
    log(next ? '⏸ kill switch on · all agents paused' : '▶ kill switch off');
  };

  const pending = drafts.filter((d) => d.state === 'pending').length;
  const shipped = drafts.filter((d) => d.state === 'approved').length;
  const icon = (k: AgentKey) => AGENTS.find((a) => a.key === k)?.icon;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted">Give them a job:</span>
        {JOBS.map((j, i) => (
          <button
            key={j.label}
            type="button"
            onClick={() => run(i)}
            disabled={running}
            aria-pressed={job === i}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${job === i ? 'border-accent/60 bg-sel text-accent' : 'border-line hover:border-accent/40'} disabled:opacity-50`}
          >
            {j.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-2">
        {AGENTS.map((a) => {
          const s = status[a.key];
          const tone = s === 'working' ? 'border-sky/60 bg-sky/10' : s === 'drafted' ? 'border-mint/50 bg-mint/10' : s === 'blocked' ? 'border-coral/60 bg-coral/10' : 'border-line bg-card/40';
          return (
            <div key={a.key} className={`rounded-xl border p-2.5 text-center transition ${tone} ${paused ? 'opacity-40' : ''}`}>
              <div className={`text-xl ${s === 'working' ? 'animate-bounce' : ''}`}>{a.icon}</div>
              <div className="mt-1 truncate text-[11px] font-bold">{a.name}</div>
              <div className={`font-mono text-[10px] ${s === 'blocked' ? 'text-coral' : s === 'drafted' ? 'text-mint' : s === 'working' ? 'text-sky' : 'text-muted'}`}>
                {paused ? 'paused' : s === 'blocked' ? 'blocked ✋' : s}
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-line bg-black/20 p-3">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-bold">📥 Approval inbox</span>
          <span className="text-muted">{pending} waiting · {shipped} shipped</span>
        </div>
        {drafts.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">{running ? 'Agents are working…' : 'Pick a job. Drafts land here.'}</p>
        ) : (
          <ul className="space-y-2">
            {drafts.map((d) => (
              <li
                key={d.id}
                className={`pop-in flex items-center gap-3 rounded-xl border p-2.5 ${d.state === 'approved' ? 'border-mint/40 bg-mint/5' : d.state === 'rejected' ? 'border-line opacity-50' : 'border-line bg-card/60'}`}
              >
                <span className="text-lg">{icon(d.agent)}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{d.title} <span className="font-normal text-muted">→ {d.to}</span></p>
                  <p className="truncate text-xs text-muted">{d.body}</p>
                </div>
                {d.state === 'pending' ? (
                  <div className="flex shrink-0 gap-1">
                    <button type="button" onClick={() => decide(d, false)} className="grid h-8 w-8 place-items-center rounded-full border border-coral/50 text-coral hover:bg-coral/10" aria-label={`Reject ${d.title}`}>✕</button>
                    <button type="button" onClick={() => decide(d, true)} className="grid h-8 w-8 place-items-center rounded-full border border-mint/50 text-mint hover:bg-mint/10" aria-label={`Approve ${d.title}`}>✓</button>
                  </div>
                ) : (
                  <span className={`shrink-0 font-mono text-[11px] ${d.state === 'approved' ? 'text-mint' : 'text-muted'}`}>{d.state === 'approved' ? 'shipped ✓' : 'rejected'}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-stretch gap-2">
        <div className="ds-log min-h-24 overflow-hidden rounded-xl border border-line bg-black/30 p-2.5 font-mono text-[11px] leading-relaxed text-muted">
          {ledger.map((l, i) => (
            <p key={i} className={`truncate ${l.includes('✋') || l.includes('⏸') ? 'text-coral' : l.includes('✓') ? 'text-mint' : ''}`}>{l}</p>
          ))}
        </div>
        <button
          type="button"
          onClick={toggleKill}
          aria-pressed={paused}
          className={`flex w-24 flex-col items-center justify-center rounded-xl border text-xs font-bold transition ${paused ? 'border-coral bg-coral/20 text-coral' : 'border-coral/40 text-coral hover:bg-coral/10'}`}
        >
          <span className="text-2xl">{paused ? '▶' : '⏻'}</span>
          {paused ? 'Resume' : 'Kill switch'}
        </button>
      </div>
    </div>
  );
}
