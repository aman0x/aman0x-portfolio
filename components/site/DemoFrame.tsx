'use client';

import { useState, type ReactNode } from 'react';

interface DemoFrameProps {
  id: string;
  chapter: string;
  year: string;
  company: string;
  title: string;
  story: ReactNode;
  proof: string[];
  how: ReactNode;
  children: ReactNode;
  wide?: boolean;
}

export default function DemoFrame({ id, chapter, year, company, title, story, proof, how, children, wide }: DemoFrameProps) {
  const [flipped, setFlipped] = useState(false);

  return (
    <section id={id} className={`mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-6 px-5 md:gap-10 ${wide ? '' : 'md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'}`}>
      <div className={wide ? 'grid gap-6 md:grid-cols-2 md:items-end' : 'md:sticky md:top-24 md:self-start'}>
        <div>
        <p className="ds-eyebrow">{chapter} · {year} · {company}</p>
        <h2 className="font-heading mt-3 text-2xl font-bold leading-tight md:text-3xl">{title}</h2>
        <div className="mt-3 text-muted">{story}</div>
        </div>
        <div>
        <ul className={`space-y-2 text-sm ${wide ? '' : 'mt-5'}`}>
          {proof.map((p) => (
            <li key={p} className="flex gap-2">
              <span className="text-mint">✓</span>
              <span>{p}</span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="ds-btn ds-btn--ghost mt-6"
          aria-pressed={flipped}
        >
          {flipped ? '← Back to demo' : 'How it works ↻'}
        </button>
        </div>
      </div>

      <div className={flipped ? 'flip-on' : ''}>
        <div className="flip-inner">
          <div className="ds-card flip-front p-4 md:p-6" inert={flipped}>
            {children}
          </div>
          <div className="ds-card flip-back p-4 md:p-6" inert={!flipped}>
            <p className="ds-eyebrow mb-3">How it works</p>
            {how}
          </div>
        </div>
      </div>
    </section>
  );
}
