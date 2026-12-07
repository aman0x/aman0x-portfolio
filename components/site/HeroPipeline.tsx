'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { career, parse, run, PRESETS, type CareerRow } from '@/lib/career';

type Result = ReturnType<typeof run>;
type OutKey = 'years' | 'companies' | 'products' | 'team';

const OUTPUTS: { id: OutKey; label: string; fmt: (r: Result) => string; why: (r: CareerRow) => boolean }[] = [
  { id: 'years', label: 'years', fmt: (r) => `${r.years}`, why: () => true },
  { id: 'companies', label: 'companies', fmt: (r) => `${r.companies}`, why: () => true },
  { id: 'products', label: 'products shipped', fmt: (r) => `${r.products}`, why: (c) => c.products > 0 },
  { id: 'team', label: 'peak team led', fmt: (r) => (r.team ? `${r.team}+` : 'IC'), why: (c) => c.team > 0 },
];

const STAGES = ['scan', 'filter', 'aggregate'];
const DEFAULT_Q = PRESETS[0].q;

interface Box { x: number; y: number; w: number; h: number }
interface Layout {
  wide: boolean;
  vb: [number, number];
  src: (i: number) => Box;
  out: (i: number) => Box;
  core: Box;
  inEdge: (b: Box, i: number) => string;
  outEdge: (b: Box, i: number) => string;
  labels: { x: number; y: number; t: string; anchor?: 'start' | 'middle' | 'end' }[];
}

const WIDE: Layout = {
  wide: true,
  vb: [1120, 372],
  src: (i) => ({ x: 0, y: 36 + i * 56, w: 200, h: 42 }),
  out: (i) => ({ x: 920, y: 36 + i * 84, w: 200, h: 64 }),
  core: { x: 420, y: 118, w: 280, h: 164 },
  inEdge: (b, i) => {
    const ty = 200 + (i - 2.5) * 16;
    return `M${b.x + b.w},${b.y + b.h / 2} C315,${b.y + b.h / 2} 320,${ty} 420,${ty}`;
  },
  outEdge: (b, i) => {
    const sy = 200 + (i - 1.5) * 18;
    return `M700,${sy} C805,${sy} 810,${b.y + b.h / 2} ${b.x},${b.y + b.h / 2}`;
  },
  labels: [
    { x: 0, y: 18, t: 'TABLE career · 6 ROWS' },
    { x: 560, y: 100, t: 'QUERY ENGINE', anchor: 'middle' },
    { x: 1120, y: 18, t: 'RESULT', anchor: 'end' },
  ],
};

const TALL: Layout = {
  wide: false,
  vb: [360, 560],
  src: (i) => ({ x: 4 + (i % 3) * 120, y: 26 + Math.floor(i / 3) * 54, w: 112, h: 44 }),
  out: (i) => ({ x: 4 + (i % 2) * 180, y: 396 + Math.floor(i / 2) * 82, w: 172, h: 72 }),
  core: { x: 20, y: 196, w: 320, h: 150 },
  inEdge: (b, i) => {
    const tx = 180 + (i - 2.5) * 22;
    return `M${b.x + b.w / 2},${b.y + b.h} C${b.x + b.w / 2},170 ${tx},160 ${tx},196`;
  },
  outEdge: (b, i) => {
    const sx = 180 + (i - 1.5) * 30;
    return `M${sx},346 C${sx},372 ${b.x + b.w / 2},366 ${b.x + b.w / 2},${b.y}`;
  },
  labels: [
    { x: 4, y: 14, t: 'TABLE career · 6 ROWS' },
    { x: 4, y: 386, t: 'RESULT' },
  ],
};

function useCount(target: number, motion: boolean) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (!motion) {
      from.current = target;
      const t = setTimeout(() => setV(target), 0);
      return () => clearTimeout(t);
    }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 600);
      const e = 1 - (1 - k) ** 3;
      setV(a + (target - a) * e);
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, motion]);
  return v;
}

interface View {
  result: Result;
  where: string;
  ms: number;
  error: string | null;
}

function OutValue({ id, r, motion }: { id: OutKey; r: Result; motion: boolean }) {
  const target = id === 'years' ? r.years : id === 'companies' ? r.companies : id === 'products' ? r.products : r.team;
  const v = useCount(target, motion);
  if (id === 'team') return <>{r.team === 0 ? 'IC' : `${Math.round(v)}+`}</>;
  if (id === 'years') return <>{v.toFixed(1)}</>;
  return <>{Math.round(v)}</>;
}

function Diagram({ L, view, stage, motion, focus, setFocus, pickSource }: {
  L: Layout;
  view: View;
  stage: number;
  motion: boolean;
  focus: OutKey | null;
  setFocus: (k: OutKey | null) => void;
  pickSource: (r: CareerRow) => void;
}) {
  const hit = new Set(view.result.rows.map((r) => r.id));
  const focusOut = focus ? OUTPUTS.find((o) => o.id === focus)! : null;
  const srcOn = (r: CareerRow) => hit.has(r.id) && (!focusOut || focusOut.why(r));
  const filtered = view.result.rows.length < career.length;
  const C = L.core;
  const onKey = (fn: () => void) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fn();
    }
  };
  const status = view.error
    ? { t: 'error', c: 'fill-coral' }
    : stage >= 0
      ? { t: 'running', c: 'fill-sky' }
      : { t: `${view.result.rows.length} rows`, c: 'fill-mint' };
  const line1 = view.error ? `ERROR ${view.error}` : view.where || 'no filter · full table';
  const line2 = view.error
    ? 'tap a chip to try a working query'
    : `${view.result.rows.length} of ${career.length} rows · ${view.ms.toFixed(2)} ms`;
  const fit = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

  return (
    <svg viewBox={`0 0 ${L.vb[0]} ${L.vb[1]}`} className="h-auto w-full select-none" role="group" aria-label="Query engine: career rows flow through scan, filter and aggregate into result numbers">
      {L.labels.map((l) => (
        <text key={l.t} x={l.x} y={l.y} textAnchor={l.anchor ?? 'start'} className="fill-accent/70 text-[10px] font-extrabold tracking-[0.22em]">{l.t}</text>
      ))}

      {career.map((r, i) => {
        const d = L.inEdge(L.src(i), i);
        const on = srcOn(r);
        return (
          <g key={r.id} className={`transition-opacity duration-500 ${on ? '' : 'opacity-10'}`}>
            <path d={d} fill="none" strokeWidth={on ? 1.6 : 1} className={`${on ? 'stroke-sky/50' : 'stroke-sky/20'}`} />
          </g>
        );
      })}

      {OUTPUTS.map((o, i) => {
        const d = L.outEdge(L.out(i), i);
        const on = !view.error && (!focus || focus === o.id);
        return (
          <g key={o.id} className={`transition-opacity duration-500 ${on ? '' : 'opacity-15'}`}>
            <path d={d} fill="none" strokeWidth={1.6} className={`stroke-mint/45`} />
          </g>
        );
      })}

      {career.map((r, i) => {
        const b = L.src(i);
        const on = srcOn(r);
        const lit = on && (filtered || focus !== null);
        return (
          <g
            key={r.id}
            role="button"
            tabIndex={0}
            aria-label={`Query ${r.name}`}
            onClick={() => pickSource(r)}
            onKeyDown={onKey(() => pickSource(r))}
            className="cursor-pointer outline-none [&:focus-visible_rect]:stroke-accent"
          >
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={12} className="fill-list" />
            <g className={`transition-opacity duration-500 ${on ? '' : 'opacity-30'}`}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={12} strokeWidth={lit ? 1.6 : 1} className={lit ? 'fill-[#2a2f55] stroke-accent/70' : 'fill-list stroke-[rgba(201,194,240,.22)] hover:stroke-accent/60'} />
              <circle cx={b.x + 14} cy={b.y + b.h / 2} r={3.5} className={on ? 'fill-mint' : 'fill-muted/40'} />
              <text x={b.x + 26} y={b.y + 18} className="fill-fg text-[13px] font-bold">{r.name}</text>
              <text x={b.x + 26} y={b.y + 34} className="fill-muted font-mono text-[10px]">
                {Math.floor(r.from)}–{r.to >= 2026.9 ? 'now' : String(Math.floor(r.to)).slice(2)}{L.wide ? ` · ${r.level === 'lead' ? 'VP' : 'IC'}` : ''}
              </text>
            </g>
          </g>
        );
      })}

      <g>
        <rect x={C.x} y={C.y} width={C.w} height={C.h} rx={18} className="fill-[#1e2550] stroke-accent/40" strokeWidth={1.2} />
        <text x={C.x + 18} y={C.y + 28} className="fill-fg font-mono text-[14px] font-bold">aman=#</text>
        <circle cx={C.x + C.w - 18 - status.t.length * 6.4 - 10} cy={C.y + 23} r={4} className={status.c} />
        <text x={C.x + C.w - 18} y={C.y + 27} textAnchor="end" className={`${status.c} text-[11px] font-bold`}>{status.t}</text>
        {STAGES.map((st, i) => {
          const w = (C.w - 36 - 16) / 3;
          const x = C.x + 18 + i * (w + 8);
          const act = stage === i;
          const done = stage === -1 && !view.error;
          return (
            <g key={st}>
              <rect x={x} y={C.y + 44} width={w} height={26} rx={8} className={act ? 'fill-sky/30 stroke-sky' : done ? 'fill-mint/10 stroke-mint/40' : 'fill-black/20 stroke-[rgba(201,194,240,.16)]'} />
              <text x={x + w / 2} y={C.y + 61} textAnchor="middle" className={`font-mono text-[11px] ${act ? 'fill-fg' : done ? 'fill-mint' : 'fill-muted'}`}>{st}</text>
            </g>
          );
        })}
        <text x={C.x + 18} y={C.y + 98} className={`font-mono text-[11.5px] font-bold ${view.error ? 'fill-coral' : 'fill-accent'}`}>{fit(line1, L.wide ? 36 : 42)}</text>
        <text x={C.x + 18} y={C.y + 118} className="fill-muted text-[12px]">{line2}</text>
      </g>

      {OUTPUTS.map((o, i) => {
        const b = L.out(i);
        const me = focus === o.id;
        const on = !view.error && (!focus || me);
        return (
          <g
            key={o.id}
            role="button"
            tabIndex={0}
            aria-pressed={me}
            aria-label={`${o.fmt(view.result)} ${o.label}: show which rows feed it`}
            onClick={() => setFocus(me ? null : o.id)}
            onKeyDown={onKey(() => setFocus(me ? null : o.id))}
            className="cursor-pointer outline-none [&:focus-visible_rect]:stroke-accent"
          >
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={14} className="fill-bg" />
            <g className={`transition-opacity duration-500 ${on ? '' : 'opacity-35'}`}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={14} strokeWidth={me ? 1.6 : 1} className={me ? 'fill-[#3a3a52] stroke-accent' : 'fill-card/60 stroke-[rgba(255,233,168,.25)] hover:stroke-accent/60'} />
              <text x={b.x + 16} y={b.y + 36} className="font-heading fill-accent text-[28px] font-bold">
                <OutValue id={o.id} r={view.result} motion={motion} />
              </text>
              <text x={b.x + 16} y={b.y + b.h - 12} className="fill-muted text-[11px]">{o.label}</text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

function evaluate(q: string): View {
  const t0 = performance.now();
  const p = parse(q);
  if (!p.ok) return { result: run([{ field: 'company', op: '=', value: '__none__' }]), where: '', ms: 0, error: p.error };
  const result = run(p.conds);
  const where = p.conds.map((c) => `${c.field} ${c.op} '${c.value}'`).join(' AND ');
  return { result, where: where ? `WHERE ${where}` : '', ms: performance.now() - t0, error: null };
}

const INITIAL: View = { ...evaluate(DEFAULT_Q), ms: 0.04 };

export default function HeroPipeline({ cv, linkedin }: { cv: string; linkedin: string }) {
  const [query, setQuery] = useState(DEFAULT_Q);
  const [view, setView] = useState<View>(INITIAL);
  const [stage, setStage] = useState(-1);
  const [motion, setMotion] = useState(false);
  const [focus, setFocus] = useState<OutKey | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const t = setTimeout(() => setMotion(!window.matchMedia('(prefers-reduced-motion: reduce)').matches), 0);
    const all = timers.current;
    return () => {
      clearTimeout(t);
      all.forEach(clearTimeout);
    };
  }, []);

  const execute = (q: string) => {
    timers.current.forEach(clearTimeout);
    setFocus(null);
    const next = evaluate(q);
    if (!motion || next.error) {
      setStage(-1);
      setView(next);
      return;
    }
    setStage(0);
    timers.current = [
      setTimeout(() => setStage(1), 220),
      setTimeout(() => setStage(2), 440),
      setTimeout(() => { setStage(-1); setView(next); }, 660),
    ];
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    execute(query);
  };

  const preset = (q: string) => {
    setQuery(q);
    execute(q);
  };

  const pickSource = (r: CareerRow) => preset(`SELECT * FROM career WHERE company = '${r.id}'`);

  return (
    <div>
      <div className="ds-card p-4 md:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <p className="ds-eyebrow">Query my career</p>
        </div>

        <form onSubmit={submit} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <label htmlFor="sql" className="sr-only">SQL query</label>
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl border border-line bg-black/30 px-3 py-2 font-mono text-[13px] focus-within:border-accent/50">
            <span className="shrink-0 text-mint">aman=#</span>
            <input
              id="sql"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              spellCheck={false}
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent text-fg outline-none"
            />
          </div>
          <button type="submit" className="ds-btn ds-btn--primary shrink-0">▶ Run</button>
        </form>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => preset(p.q)}
              aria-pressed={query === p.q}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${query === p.q ? 'bg-sel text-accent' : 'bg-line/40 text-muted hover:bg-line/70 hover:text-fg'}`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="mt-5 hidden md:block">
          <Diagram L={WIDE} view={view} stage={stage} motion={motion} focus={focus} setFocus={setFocus} pickSource={pickSource} />
        </div>
        <div className="mt-5 md:hidden">
          <Diagram L={TALL} view={view} stage={stage} motion={motion} focus={focus} setFocus={setFocus} pickSource={pickSource} />
        </div>

        {view.error && <p className="mt-4 font-mono text-[11px] text-coral" aria-live="polite">ERROR: {view.error}</p>}

        <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 md:flex-row md:items-center md:justify-end">
          <div className="flex flex-wrap gap-2">
            <a href={cv} className="ds-btn ds-btn--primary" download>⬇ Download CV</a>
            <a href="#contact" className="ds-btn ds-btn--ghost">✉ Contact me</a>
            <a href={linkedin} className="ds-btn ds-btn--ghost" target="_blank" rel="noopener noreferrer">in LinkedIn</a>
          </div>
        </div>
      </div>

    </div>
  );
}
