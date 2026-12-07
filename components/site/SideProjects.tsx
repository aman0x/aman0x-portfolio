'use client';

import { useState } from 'react';
import { sideProjects } from '@/lib/resume';

const TYPE_TONE: Record<string, string> = { feat: 'text-mint', chore: 'text-accent', sec: 'text-coral' };

export default function SideProjects() {
  const [open, setOpen] = useState(sideProjects[0].name);
  const p = sideProjects.find((x) => x.name === open) ?? sideProjects[0];

  return (
    <section id="side" className="mx-auto max-w-6xl px-5">
      <p className="ds-eyebrow">Side projects</p>
      <h2 className="font-heading mt-3 text-2xl font-bold md:text-3xl">What I build after work</h2>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="grid grid-cols-2 gap-3 self-start">
          {sideProjects.map((s) => {
            const on = s.name === open;
            return (
              <button
                key={s.name}
                type="button"
                onClick={() => setOpen(s.name)}
                aria-pressed={on}
                className={`rounded-2xl border p-4 text-left transition ${on ? 'border-accent/60 bg-sel' : 'border-line bg-card/40 hover:border-accent/40'}`}
              >
                <span className={`block font-bold ${on ? 'text-accent' : ''}`}>{s.name}</span>
                <span className="mt-1 block text-xs text-muted">{s.tag}</span>
                <span className="mt-3 block font-mono text-[10px] text-muted/80">{s.commits.length} commits</span>
              </button>
            );
          })}
        </div>

        <div key={p.name} className="ds-card pop-in p-5 font-mono text-[12px] leading-relaxed" aria-live="polite">
          <p className="text-muted">$ git log --oneline <span className="text-accent">{p.name.toLowerCase()}</span></p>
          <ul className="mt-3 space-y-1.5">
            {p.commits.map((c, k) => {
              const m = c.match(/^(\w+)(\([^)]*\))?:\s*(.*)$/);
              return (
                <li key={c} className="flex gap-2">
                  <span className="shrink-0 text-muted/60">{(0x5e1d3a + p.name.length * 4099 + k * 7919).toString(16).slice(-7)}</span>
                  <span className="min-w-0">
                    {m ? (
                      <>
                        <span className={TYPE_TONE[m[1]] ?? 'text-sky'}>{m[1]}</span>
                        <span className="text-muted">{m[2] ?? ''}:</span> <span className="font-sans text-fg">{m[3]}</span>
                      </>
                    ) : c}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex flex-wrap gap-1.5 font-sans">
            {p.stack.map((t) => <span key={t} className="rounded-full bg-line/50 px-2 py-0.5 text-[11px] text-muted">{t}</span>)}
          </div>
          {(p.href || p.demo) && (
            <div className="mt-5 flex flex-wrap gap-2 font-sans">
              {p.href && <a href={p.href} className="ds-btn ds-btn--ghost !py-2 text-xs" {...(p.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>Open ↗</a>}
              {p.demo && <a href={p.demo} className="ds-btn ds-btn--ghost !py-2 text-xs">▶ See the demo</a>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
