'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { career } from '@/lib/career';
import { jobLogs, roles, timeline } from '@/lib/resume';

const START = 2012.5;
const END = 2027;
const pct = (y: number) => ((y - START) / (END - START)) * 100;
const MAIN = 14;
const LEAD = 40;
const HASH = ['e7c41a9', 'b3f08d2', '9a12c6e', '4d7e5b1', 'c08a3f7', '61be2d4'];
const EDU = {
  degree: 'B.E. Information Technology',
  school: 'Kanpur Institute of Technology',
  place: 'Kanpur, Uttar Pradesh',
  year: 'May 2013',
};

const GLANCE = [
  { label: 'years', value: '12+' },
  { label: 'companies', value: '6' },
  { label: 'VP roles', value: '2×' },
  { label: 'peak team', value: '40+' },
];

type Pt = { y: number; lead: boolean };

const rows = roles.map((r) => {
  const c = career.find((x) => x.name === r.company);
  return { ...r, lead: r.role.startsWith('VP'), now: r.period.includes('now'), team: c?.team ?? 0 };
});

export default function ExperienceSection() {
  const [hover, setHover] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(roles[0].company);
  const listRef = useRef<HTMLOListElement>(null);
  const dots = useRef<(HTMLSpanElement | null)[]>([]);
  const [pts, setPts] = useState<Pt[]>([]);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      setPts(
        dots.current.map((d, i) => ({
          y: d ? (d.parentElement?.offsetTop ?? 0) + d.offsetTop + d.offsetHeight / 2 : 0,
          lead: i < rows.length ? rows[i].lead : false,
        })),
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  const first = pts[0];
  const last = pts[pts.length - 1];
  const leadIdx = rows.map((r, i) => (r.lead ? i : -1)).filter((i) => i >= 0);
  let lead = '';
  if (pts.length && leadIdx.length) {
    const top = pts[leadIdx[0]];
    const above = pts[leadIdx[0] - 1];
    const below = pts[leadIdx[leadIdx.length - 1] + 1];
    lead = `M${MAIN} ${below.y} C${MAIN} ${below.y - 26} ${LEAD} ${below.y - 22} ${LEAD} ${below.y - 46} L${LEAD} ${top.y} L${LEAD} ${above.y + 46} C${LEAD} ${above.y + 22} ${MAIN} ${above.y + 26} ${MAIN} ${above.y}`;
  }

  return (
    <section id="experience" className="mx-auto max-w-6xl px-5">
      <p className="ds-eyebrow">Experience</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-heading text-2xl font-bold md:text-3xl">12 years, 6 companies</h2>
        <p className="font-mono text-xs text-muted">
          git log --graph <span className="text-accent">--branch lead</span>
        </p>
      </div>

      <div className="mt-8 hidden md:block">
        <div className="relative h-14">
          <div
            className="absolute inset-y-2 flex w-8 -translate-x-1/2 items-center justify-center rounded-full border border-sky/50 bg-sky/10 text-sm"
            style={{ left: `${pct(2013.4)}%` }}
            title={`${EDU.degree} · ${EDU.year}`}
          >
            🎓
          </div>
          {timeline.map((t) => {
            const r = rows.find((x) => x.company === t.name);
            const on = hover === t.name;
            const tone = r?.lead ? 'border-accent/50 bg-accent/15' : r?.now ? 'border-mint/50 bg-mint/10' : 'border-line bg-card/50';
            return (
              <button
                key={t.name}
                type="button"
                onMouseEnter={() => setHover(t.name)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(t.name)}
                onBlur={() => setHover(null)}
                onClick={() => { setOpen(t.name); document.getElementById(`job-${t.name}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}
                className={`absolute inset-y-0 flex flex-col justify-center rounded-xl border px-3 text-left transition ${tone} ${on ? 'ring-2 ring-accent/60' : hover ? 'opacity-50' : ''}`}
                style={{ left: `calc(${pct(t.from)}% + 2px)`, width: `calc(${pct(t.to) - pct(t.from)}% - 4px)` }}
              >
                <span className={`truncate text-[13px] font-bold ${r?.lead ? 'text-accent' : r?.now ? 'text-mint' : ''}`}>{t.name}</span>
                <span className="truncate text-[10px] text-muted">{r?.lead ? `VP · team ${r.team}+` : r?.now ? 'now' : Math.floor(t.from)}</span>
              </button>
            );
          })}
        </div>
        <div className="relative mt-2 h-4 border-t border-line font-mono text-[10px] text-muted">
          {[2014, 2016, 2018, 2020, 2022, 2024, 2026].map((y) => (
            <span key={y} className="absolute top-1 -translate-x-1/2" style={{ left: `${pct(y)}%` }}>{y}</span>
          ))}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
      <div className="relative">
        <svg className="pointer-events-none absolute left-0 top-0 h-full w-14 overflow-visible" aria-hidden>
          {first && last && <line x1={MAIN} x2={MAIN} y1={first.y} y2={last.y} stroke="var(--line)" strokeWidth={2} />}
          {lead && <path d={lead} fill="none" stroke="var(--accent)" strokeOpacity={0.6} strokeWidth={2} />}
        </svg>

        <ol ref={listRef} className="relative space-y-3">
          {rows.map((r, i) => {
            const on = hover === r.company;
            const isOpen = open === r.company;
            const log = jobLogs[r.company];
            return (
              <li
                key={r.company}
                id={`job-${r.company}`}
                onMouseEnter={() => setHover(r.company)}
                onMouseLeave={() => setHover(null)}
                className="relative grid grid-cols-[56px_minmax(0,1fr)] scroll-mt-24"
              >
                <span
                  ref={(el) => { dots.current[i] = el; }}
                  className={`absolute top-5 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-bg ${r.lead ? 'bg-accent' : r.now ? 'bg-mint' : 'bg-muted/70'} ${on ? 'scale-125' : ''} transition`}
                  style={{ left: r.lead ? LEAD : MAIN }}
                />
                <span />
                <div className={`rounded-2xl border transition ${isOpen ? 'border-accent/40 bg-card' : on ? 'border-line bg-card/50' : 'border-transparent'}`}>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : r.company)}
                    aria-expanded={isOpen}
                    className="block w-full p-4 text-left"
                  >
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="font-mono text-[11px] text-muted/70">{HASH[i]}</span>
                    <span className="font-bold">{r.company}</span>
                    <span className={`text-sm ${r.lead ? 'text-accent' : 'text-muted'}`}>{r.role}</span>
                    {r.now && <span className="rounded-full bg-mint/15 px-2 py-0.5 font-mono text-[10px] font-bold text-mint">HEAD</span>}
                    {r.lead && <span className="rounded-full bg-accent/15 px-2 py-0.5 font-mono text-[10px] font-bold text-accent">lead</span>}
                  </div>
                  <p className="mt-1 text-sm">{r.line}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                    <span className="font-mono">{r.period}</span>
                    <span>· {r.place}</span>
                  </div>
                  {r.team > 0 && (
                    <div className="mt-3 flex items-center gap-2">
                      <div className="h-1.5 w-40 overflow-hidden rounded-full bg-line/50">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${(r.team / 40) * 100}%` }} />
                      </div>
                      <span className="font-mono text-[11px] text-accent">team 0 → {r.team}+</span>
                    </div>
                  )}
                  <span className="mt-2 block font-mono text-[11px] text-accent/80">{isOpen ? '▾ hide log' : `▸ git log · ${log?.commits.length ?? 0} commits`}</span>
                  </button>
                  {isOpen && log && (
                    <div className="pop-in mx-4 mb-4 rounded-xl border border-line bg-black/30 p-4 font-mono text-[12px] leading-relaxed">
                      <p><span className="text-accent">commit {HASH[i]}</span>{r.now && <span className="text-mint"> (HEAD → main)</span>}{r.lead && <span className="text-accent"> (lead)</span>}</p>
                      <p className="text-muted">Author: Aman Singh Chandel</p>
                      <p className="text-muted">Date:   {log.dates} · {r.place}</p>
                      <p className="mt-2 font-sans text-sm text-fg">{log.about}</p>
                      <ul className="mt-3 space-y-1">
                        {log.commits.map((c, k) => {
                          const m = c.match(/^(\w+)(\([^)]*\))?:\s*(.*)$/);
                          return (
                            <li key={c} className="flex gap-2">
                              <span className="shrink-0 text-muted/60">{(parseInt(HASH[i], 16) + k * 7919).toString(16).slice(-7)}</span>
                              <span className="min-w-0">
                                {m ? (
                                  <>
                                    <span className={m[1] === 'feat' ? 'text-mint' : m[1] === 'chore' ? 'text-accent' : m[1] === 'sec' ? 'text-coral' : 'text-sky'}>{m[1]}</span>
                                    <span className="text-muted">{m[2] ?? ''}:</span> <span className="font-sans text-fg">{m[3]}</span>
                                  </>
                                ) : c}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                      <div className="mt-3 flex flex-wrap gap-1.5 font-sans">
                        {log.stack.map((t) => <span key={t} className="rounded-full bg-line/50 px-2 py-0.5 text-[11px] text-muted">{t}</span>)}
                      </div>
                    </div>
                  )}
                </div>
              </li>
            );
          })}

          <li id="job-education" className="relative grid grid-cols-[56px_minmax(0,1fr)]">
            <span
              ref={(el) => { dots.current[rows.length] = el; }}
              className="absolute top-5 grid h-6 w-6 -translate-x-1/2 place-items-center rounded-full border border-sky/50 bg-bg text-xs"
              style={{ left: MAIN }}
            >
              🎓
            </span>
            <span />
            <div className="rounded-2xl border border-sky/30 bg-sky/5 p-4">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="font-mono text-[11px] text-muted/70">0000000</span>
                <span className="font-bold">{EDU.degree}</span>
                <span className="rounded-full bg-sky/15 px-2 py-0.5 font-mono text-[10px] font-bold text-sky">initial commit</span>
              </div>
              <p className="mt-1 text-sm text-muted">{EDU.school} · <span className="font-mono">2013</span></p>
            </div>
          </li>
        </ol>
      </div>

      <aside className="ds-card self-start p-5 lg:sticky lg:top-24">
        <p className="ds-eyebrow">At a glance</p>
        <dl className="mt-4 grid grid-cols-2 gap-3">
          {GLANCE.map((g) => (
            <div key={g.label} className="rounded-xl bg-black/20 p-3">
              <dt className="text-[11px] text-muted">{g.label}</dt>
              <dd className="font-heading text-2xl font-bold text-accent">{g.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 border-t border-line pt-4">
          <p className="text-[11px] font-bold uppercase tracking-widest text-sky">Education</p>
          <p className="mt-2 font-bold">{EDU.degree}</p>
          <p className="text-sm text-muted">{EDU.school}</p>
          <p className="mt-1 font-mono text-[11px] text-muted">{EDU.year} · {EDU.place}</p>
        </div>
      </aside>
      </div>
    </section>
  );
}
