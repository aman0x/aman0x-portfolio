'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Label = 0 | 1;
type Step = 'label' | 'train' | 'test';

const TRAIN: { clue: string; answer: string; reviewer: Label }[] = [
  { clue: 'Sleeps upside down in caves and hunts by echo', answer: 'bat', reviewer: 1 },
  { clue: 'It is a very big animal', answer: 'elephant', reviewer: 0 },
  { clue: 'Black and white, and only eats bamboo', answer: 'panda', reviewer: 1 },
  { clue: 'A nice thing that is a cat', answer: 'cat', reviewer: 0 },
  { clue: 'Carries water in its hump across deserts', answer: 'camel', reviewer: 1 },
  { clue: 'It is an animal, very nice', answer: 'dog', reviewer: 0 },
  { clue: 'Changes skin colour to hide on leaves', answer: 'chameleon', reviewer: 1 },
  { clue: 'A big thing in the sea, a whale', answer: 'whale', reviewer: 0 },
  { clue: 'Flies thousands of km south every winter', answer: 'stork', reviewer: 1 },
  { clue: 'It is a very small thing', answer: 'ant', reviewer: 0 },
];

const TEST: { clue: string; answer: string; reviewer: Label }[] = [
  { clue: 'Hunts at night and turns its head almost all the way round', answer: 'owl', reviewer: 1 },
  { clue: 'It is a very big thing', answer: 'hippo', reviewer: 0 },
  { clue: 'Builds dams across rivers with its teeth', answer: 'beaver', reviewer: 1 },
  { clue: 'A nice animal, it is a horse', answer: 'horse', reviewer: 0 },
  { clue: 'Stripes, and hides in tall grass', answer: 'tiger', reviewer: 1 },
  { clue: 'It is a thing that is nice', answer: 'rabbit', reviewer: 0 },
];

const RATES = [0.05, 0.5, 3];
const EPOCHS = 60;

const tokenize = (s: string) => s.toLowerCase().split(/[^a-z]+/).filter(Boolean);
const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

interface Model { vocab: string[]; w: number[]; b: number }

const featurize = (text: string, vocab: string[]) => {
  const t = new Set(tokenize(text));
  return vocab.map((v) => (t.has(v) ? 1 : 0));
};
const predict = (m: Model, text: string) => sigmoid(featurize(text, m.vocab).reduce((s, x, i) => s + x * m.w[i], m.b));
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const VOCAB = Array.from(new Set(TRAIN.flatMap((t) => tokenize(t.clue)))).sort();

export default function TrainDemo() {
  const [step, setStep] = useState<Step>('label');
  const [labels, setLabels] = useState<(Label | null)[]>(TRAIN.map(() => null));
  const [fly, setFly] = useState<Label | null>(null);
  const [rate, setRate] = useState(0.5);
  const [losses, setLosses] = useState<number[]>([]);
  const [model, setModel] = useState<Model | null>(null);
  const [training, setTraining] = useState(false);
  const [flipped, setFlipped] = useState<boolean[]>(TEST.map(() => false));
  const [mine, setMine] = useState('Has a long neck and eats leaves from tall trees');
  const busy = useRef(false);

  const idx = labels.findIndex((l) => l === null);
  const done = idx === -1;

  const label = useCallback(
    async (l: Label) => {
      if (busy.current || idx === -1) return;
      busy.current = true;
      setFly(l);
      await wait(260);
      setLabels((all) => all.map((x, j) => (j === idx ? l : x)));
      setFly(null);
      busy.current = false;
    },
    [idx],
  );

  useEffect(() => {
    if (step !== 'label' || done) return;
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return;
      const r = document.getElementById('train')?.getBoundingClientRect();
      if (!r || r.bottom < 0 || r.top > window.innerHeight) return;
      if (e.key === 'ArrowRight') label(1);
      if (e.key === 'ArrowLeft') label(0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, done, label]);

  const train = async () => {
    setTraining(true);
    setLosses([]);
    setFlipped(TEST.map(() => false));
    const X = TRAIN.map((t) => featurize(t.clue, VOCAB));
    const Y = labels as Label[];
    const w = VOCAB.map(() => 0);
    let b = 0;
    const hist: number[] = [];
    for (let e = 0; e < EPOCHS; e++) {
      const gw = VOCAB.map(() => 0);
      let gb = 0;
      let loss = 0;
      X.forEach((x, n) => {
        const p = sigmoid(x.reduce((s, xi, i) => s + xi * w[i], b));
        const err = p - Y[n];
        loss += -(Y[n] * Math.log(p + 1e-9) + (1 - Y[n]) * Math.log(1 - p + 1e-9));
        x.forEach((xi, i) => (gw[i] += err * xi));
        gb += err;
      });
      for (let i = 0; i < w.length; i++) w[i] -= (rate * gw[i]) / X.length;
      b -= (rate * gb) / X.length;
      hist.push(loss / X.length);
      if (e % 3 === 0 || e === EPOCHS - 1) {
        setLosses([...hist]);
        setModel({ vocab: VOCAB, w: [...w], b });
        await wait(35);
      }
    }
    setTraining(false);
  };

  const words = useMemo(() => {
    if (!model) return VOCAB.filter((v) => v.length > 2).slice(0, 24).map((v) => ({ v, w: 0 }));
    return model.vocab
      .map((v, i) => ({ v, w: model.w[i] }))
      .filter((x) => x.v.length > 1)
      .sort((a, b) => Math.abs(b.w) - Math.abs(a.w))
      .slice(0, 24)
      .sort((a, b) => a.v.localeCompare(b.v));
  }, [model]);

  const preds = model ? TEST.map((t) => predict(model, t.clue)) : [];
  const correct = preds.filter((p, i) => (p >= 0.5 ? 1 : 0) === TEST[i].reviewer).length;
  const pMine = model ? predict(model, mine) : null;
  const disagree = labels.filter((l, i) => l !== null && l !== TRAIN[i].reviewer).length;

  const W = 220;
  const H = 54;
  const maxLoss = Math.max(0.8, ...losses);
  const path = losses.map((l, i) => `${(i * W) / (EPOCHS - 1)},${H - 3 - (l / maxLoss) * (H - 6)}`).join(' ');

  const tabs: { id: Step; label: string; ok: boolean }[] = [
    { id: 'label', label: '1 · Label', ok: true },
    { id: 'train', label: '2 · Train', ok: done },
    { id: 'test', label: '3 · Test', ok: !!model && !training },
  ];

  return (
    <div className="space-y-4">
      <div className="flex gap-1 rounded-full bg-black/25 p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            disabled={!t.ok}
            onClick={() => setStep(t.id)}
            aria-pressed={step === t.id}
            className={`flex-1 rounded-full px-3 py-1.5 text-xs font-bold transition ${step === t.id ? 'bg-accent text-ink' : t.ok ? 'text-muted hover:text-fg' : 'text-muted/40'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {step === 'label' && (
        <div>
          <div className="relative mx-auto h-56 max-w-md">
            {!done &&
              [2, 1].map((d) =>
                idx + d < TRAIN.length ? (
                  <div
                    key={d}
                    className="absolute inset-0 rounded-3xl border border-line bg-card"
                    style={{ transform: `translateY(${d * 8}px) scale(${1 - d * 0.04})`, opacity: 1 - d * 0.3 }}
                  />
                ) : null,
              )}
            {done ? (
              <div className="pop-in absolute inset-0 grid place-items-center rounded-3xl border border-mint/40 bg-mint/10 p-6 text-center">
                <div>
                  <p className="font-heading text-2xl font-bold text-mint">10 / 10 labelled</p>
                  <p className="mt-1 text-sm text-muted">
                    {disagree ? `You disagreed with my reviewer on ${disagree}.` : 'Same calls as my reviewer.'}
                  </p>
                  <button type="button" onClick={() => setStep('train')} className="ds-btn ds-btn--primary mt-4">Next: train →</button>
                </div>
              </div>
            ) : (
              <div
                key={idx}
                className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-accent/30 bg-[linear-gradient(160deg,#2b3466,#1b2148)] p-6 shadow-2xl transition-all duration-300"
                style={fly === null ? undefined : { transform: `translateX(${fly ? 140 : -140}%) rotate(${fly ? 18 : -18}deg)`, opacity: 0 }}
              >
                <div className="flex items-center justify-between text-xs text-muted">
                  <span className="font-mono">clue {idx + 1}/{TRAIN.length}</span>
                  <span className="rounded-full bg-line/50 px-2 py-0.5">answer: {TRAIN[idx].answer}</span>
                </div>
                <p className="font-heading text-xl font-bold leading-snug md:text-2xl">“{TRAIN[idx].clue}”</p>
                <p className="text-center text-xs text-muted">Good clue? ← delete · keep →</p>
              </div>
            )}
          </div>

          {!done && (
            <div className="mt-5 flex items-center justify-center gap-3">
              <button type="button" onClick={() => label(0)} className="grid h-14 w-14 place-items-center rounded-full border border-coral/50 bg-coral/10 text-2xl text-coral transition hover:scale-105" aria-label="Delete clue">✕</button>
              <div className="flex gap-1">
                {labels.map((l, i) => (
                  <span key={i} className={`h-2 w-2 rounded-full ${l === 1 ? 'bg-mint' : l === 0 ? 'bg-coral' : i === idx ? 'bg-accent' : 'bg-line'}`} />
                ))}
              </div>
              <button type="button" onClick={() => label(1)} className="grid h-14 w-14 place-items-center rounded-full border border-mint/50 bg-mint/10 text-2xl text-mint transition hover:scale-105" aria-label="Keep clue">✓</button>
            </div>
          )}
          <p className="mt-3 text-center">
            <button type="button" onClick={() => setLabels(TRAIN.map((t) => t.reviewer))} className="text-xs font-semibold text-accent/80 hover:underline">
              skip · use my reviewer&apos;s labels
            </button>
          </p>
        </div>
      )}

      {step === 'train' && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-line bg-black/20 p-4">
            <div className="mb-3 flex items-center justify-between text-xs">
              <span className="font-bold">What the model learns</span>
              <span className="text-muted"><span className="text-mint">■</span> keep · <span className="text-coral">■</span> delete</span>
            </div>
            <div className="flex min-h-28 flex-wrap content-start gap-1.5">
              {words.map(({ v, w }) => {
                const a = Math.min(1, Math.abs(w) / 1.2);
                return (
                  <span
                    key={v}
                    className="rounded-md px-2 py-0.5 font-mono transition-all duration-200"
                    style={{
                      fontSize: `${11 + a * 7}px`,
                      background: w > 0.03 ? `rgba(155,227,198,${0.08 + a * 0.35})` : w < -0.03 ? `rgba(242,114,111,${0.08 + a * 0.35})` : 'rgba(201,194,240,.08)',
                      color: w > 0.03 ? 'var(--mint)' : w < -0.03 ? 'var(--coral)' : 'var(--muted)',
                    }}
                  >
                    {v}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={train} disabled={training} className="ds-btn ds-btn--primary">
              {training ? 'Training…' : model ? '↻ Train again' : '▶ Train'}
            </button>
            <div className="flex items-center gap-1 text-xs text-muted">
              lr
              {RATES.map((r) => (
                <button key={r} type="button" onClick={() => setRate(r)} disabled={training} aria-pressed={rate === r} className={`rounded-lg px-2 py-1 font-mono ${rate === r ? 'bg-sel text-accent' : 'hover:bg-line/50'}`}>{r}</button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-2">
              <svg viewBox={`0 0 ${W} ${H}`} className="h-10 w-36" role="img" aria-label="Loss curve">
                <line x1={0} x2={W} y1={H - 3} y2={H - 3} stroke="var(--line)" />
                {path && <polyline points={path} fill="none" stroke="var(--accent)" strokeWidth={2.5} />}
              </svg>
              <span className="w-16 font-mono text-[11px] text-muted">{losses.length ? `loss ${losses[losses.length - 1].toFixed(2)}` : 'loss —'}</span>
            </div>
          </div>

          {model && !training && (
            <button type="button" onClick={() => setStep('test')} className="ds-btn ds-btn--ghost pop-in w-full">Next: test on 6 new clues →</button>
          )}
        </div>
      )}

      {step === 'test' && model && (
        <div className="space-y-4">
          <div className="flex items-baseline justify-between">
            <p className="text-sm text-muted">Tap a card to reveal the reviewer.</p>
            <p className="text-sm">
              <span className="font-heading text-2xl font-bold text-accent">{correct}/6</span>
              <span className="ml-2 text-xs text-muted">baseline 3/6</span>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
            {TEST.map((t, i) => {
              const p = preds[i];
              const guess: Label = p >= 0.5 ? 1 : 0;
              const ok = guess === t.reviewer;
              const open = flipped[i];
              return (
                <button
                  key={t.clue}
                  type="button"
                  onClick={() => setFlipped((f) => f.map((x, j) => (j === i ? !x : x)))}
                  className={`flex min-h-28 flex-col justify-between rounded-2xl border p-3 text-left transition ${open ? (ok ? 'border-mint/50 bg-mint/10' : 'border-coral/50 bg-coral/10') : 'border-line bg-card/50 hover:border-accent/40'}`}
                >
                  <span className="text-[12px] leading-snug">“{t.clue}”</span>
                  <span className="mt-2 flex items-center justify-between text-[11px]">
                    <span className={guess ? 'text-mint' : 'text-coral'}>model: {guess ? 'keep' : 'delete'} {Math.round((guess ? p : 1 - p) * 100)}%</span>
                    {open && <span className={`font-bold ${ok ? 'text-mint' : 'text-coral'}`}>{ok ? '✓' : '✗'}</span>}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-line bg-black/20 p-3">
            <label htmlFor="mine" className="text-xs text-muted">Write your own clue</label>
            <input
              id="mine"
              value={mine}
              onChange={(e) => setMine(e.target.value)}
              className="mt-2 w-full rounded-full border border-line bg-black/20 px-4 py-2 text-sm outline-none focus:border-accent/50"
            />
            {pMine !== null && (
              <div className="mt-3 flex flex-wrap items-center gap-1 text-xs">
                {tokenize(mine).map((t, i) => {
                  const k = model.vocab.indexOf(t);
                  const w = k >= 0 ? model.w[k] : 0;
                  return <span key={i} className={`rounded px-1 ${w > 0.05 ? 'bg-mint/20 text-mint' : w < -0.05 ? 'bg-coral/20 text-coral' : 'text-muted'}`}>{t}</span>;
                })}
                <span className={`ml-auto rounded-full px-2.5 py-1 font-bold ${pMine >= 0.5 ? 'bg-mint/15 text-mint' : 'bg-coral/15 text-coral'}`}>
                  {pMine >= 0.5 ? 'keep' : 'delete'} {Math.round((pMine >= 0.5 ? pMine : 1 - pMine) * 100)}%
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
