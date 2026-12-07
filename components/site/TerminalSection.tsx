'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';

const Terminal = dynamic(() => import('@/components/Terminal'), {
  ssr: false,
  loading: () => <div className="grid h-[min(640px,80dvh)] place-items-center font-mono text-sm text-[var(--terminal-green)]">booting…</div>,
});

export default function TerminalSection() {
  const [open, setOpen] = useState(false);

  return (
    <section id="terminal" className="mx-auto max-w-6xl px-5">
      <p className="ds-eyebrow">Fun mode</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold md:text-3xl">Prefer a terminal?</h2>
          <p className="mt-2 text-muted">Try <span className="font-mono text-accent">help</span>.</p>
        </div>
        {open && (
          <button type="button" onClick={() => setOpen(false)} className="ds-btn ds-btn--ghost">Close terminal</button>
        )}
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-[var(--terminal-bg)] shadow-2xl">
        {open ? (
          <Terminal />
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="group flex h-56 w-full flex-col items-start justify-center gap-3 px-6 text-left font-mono"
          >
            <span className="text-sm text-[var(--terminal-text)] opacity-70">visitor@aman0x:~$ <span className="cursor-blink text-[var(--terminal-green)]">▋</span></span>
            <span className="ds-btn ds-btn--primary font-sans">▶ Open terminal</span>
          </button>
        )}
      </div>
    </section>
  );
}
