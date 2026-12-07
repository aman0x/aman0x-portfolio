'use client';

import { useState } from 'react';
import { skillGroups, timeline } from '@/lib/resume';

const START = 2014;
const END = 2027;
const pct = (y: number) => ((y - START) / (END - START)) * 100;

export default function SkillsSection() {
  const [pick, setPick] = useState({ group: 0, item: 0 });
  const skill = skillGroups[pick.group].items[pick.item];
  const jobs = new Set(skill.at);
  const side = skill.at.filter((a) => !timeline.some((t) => t.name === a));
  const years = new Date().getFullYear() - skill.since;

  return (
    <section id="skills" className="mx-auto max-w-6xl px-5">
      <p className="ds-eyebrow">Skills</p>
      <h2 className="font-heading mt-3 text-2xl font-bold md:text-3xl">Tap a skill</h2>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="space-y-5">
          {skillGroups.map((g, gi) => (
            <div key={g.group}>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-muted">{g.group}</h3>
              <div className="flex flex-wrap gap-1.5">
                {g.items.map((s, si) => {
                  const on = pick.group === gi && pick.item === si;
                  return (
                    <button
                      key={s.name}
                      type="button"
                      onClick={() => setPick({ group: gi, item: si })}
                      aria-pressed={on}
                      className={`rounded-full border px-3 py-1.5 text-[13px] transition ${
                        on ? 'border-accent/60 bg-sel font-bold text-accent' : 'border-line bg-card/40 hover:border-accent/40 hover:text-fg'
                      }`}
                    >
                      {s.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="ds-card self-start p-5 lg:sticky lg:top-24" aria-live="polite">
          <p className="text-xs text-muted">{skillGroups[pick.group].group}</p>
          <p className="font-heading mt-1 text-2xl font-bold text-accent">{skill.name}</p>
          <p className="mt-1 text-sm text-muted">
            since {skill.since}
            {years > 0 ? ` · ${years}+ yr${years > 1 ? 's' : ''}` : ''}
          </p>

          <div className="mt-5">
            <div className="relative h-8 overflow-hidden rounded-lg bg-black/25">
              {timeline.map((t) => (
                <div
                  key={t.name}
                  title={t.name}
                  className={`absolute inset-y-1 rounded-md border transition-colors ${jobs.has(t.name) ? 'border-accent/60 bg-accent/80' : 'border-line bg-line/30'}`}
                  style={{ left: `calc(${pct(t.from)}% + 1px)`, width: `calc(${pct(t.to) - pct(t.from)}% - 2px)` }}
                />
              ))}
            </div>
            <div className="mt-1 flex justify-between font-mono text-[10px] text-muted">
              <span>2014</span><span>2018</span><span>2022</span><span>now</span>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-line bg-black/30 p-3 font-mono text-[12px]">
            <p className="text-muted">
              $ git log --grep=<span className="text-accent">&quot;{skill.name.split(' ')[0].toLowerCase()}&quot;</span>
            </p>
            <ul key={skill.name} className="mt-2 space-y-1.5">
              {skill.log.map(([at, what], k) => (
                <li key={k} className="pop-in flex gap-2" style={{ animationDelay: `${k * 60}ms` }}>
                  <span className={`shrink-0 ${side.includes(at) ? 'text-sky' : 'text-accent'}`}>{at}</span>
                  <span className="font-sans text-fg">{what}</span>
                </li>
              ))}
            </ul>
          </div>

          {skill.demo && (
            <a href={skill.demo.href} className="ds-btn ds-btn--ghost mt-4 w-full justify-center text-sm">▶ {skill.demo.label}</a>
          )}
        </div>
      </div>
    </section>
  );
}
