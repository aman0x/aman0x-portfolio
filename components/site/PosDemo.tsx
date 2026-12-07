'use client';

import { useEffect, useRef, useState } from 'react';

type TxStatus = 'queued' | 'syncing' | 'retry' | 'synced';

interface Tx {
  id: string;
  item: string;
  amount: number;
  status: TxStatus;
  tries: number;
}

const ITEMS = [
  { name: 'Coffee', icon: '☕', amount: 240 },
  { name: 'Sandwich', icon: '🥪', amount: 320 },
  { name: 'Perfume', icon: '✨', amount: 1200 },
  { name: 'Headphones', icon: '🎧', amount: 2400 },
];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function PosDemo() {
  const [online, setOnline] = useState(false);
  const [flaky, setFlaky] = useState(true);
  const [txs, setTxs] = useState<Tx[]>([]);
  const [log, setLog] = useState<string[]>(['✈ cruising at 35,000 ft · no network']);
  const [syncing, setSyncing] = useState(false);
  const seq = useRef(1);
  const failedOnce = useRef(new Set<string>());
  const logRef = useRef<HTMLDivElement>(null);

  const addLog = (line: string) => setLog((l) => [...l.slice(-40), line]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [log]);

  const update = (id: string, patch: Partial<Tx>) =>
    setTxs((all) => all.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const send = async (tx: Tx) => {
    let tries = tx.tries;
    for (;;) {
      tries += 1;
      update(tx.id, { status: 'syncing', tries });
      await wait(450);
      const fail = flaky && !failedOnce.current.has(tx.id) && Number(tx.id.slice(3)) % 2 === 0;
      if (!fail) {
        update(tx.id, { status: 'synced', tries });
        addLog(`POST /tx ${tx.id} idem=${tx.id} → 200 ✓`);
        if (tries > 1) addLog(`  server saw ${tx.id} once · duplicate ignored`);
        return;
      }
      failedOnce.current.add(tx.id);
      const backoff = 400 * 2 ** (tries - 1);
      update(tx.id, { status: 'retry', tries });
      addLog(`POST /tx ${tx.id} → timeout · retry in ${backoff}ms`);
      await wait(backoff);
    }
  };

  const pay = async (item: (typeof ITEMS)[number]) => {
    const id = `tx_${String(seq.current++).padStart(3, '0')}`;
    const tx: Tx = { id, item: item.name, amount: item.amount, status: 'queued', tries: 0 };
    setTxs((all) => [...all, tx]);
    if (!online) {
      addLog(`enqueue ${id} ${item.name} ₹${item.amount} · saved on device`);
      return;
    }
    await send(tx);
  };

  const land = async () => {
    setOnline(true);
    setSyncing(true);
    addLog('🛬 landed · network back · draining queue');
    const pending = txs.filter((t) => t.status !== 'synced');
    for (const tx of pending) await send(tx);
    addLog(pending.length ? `queue empty · ${pending.length} synced, 0 lost` : 'queue empty');
    setSyncing(false);
  };

  const takeOff = () => {
    setOnline(false);
    addLog('✈ took off · network gone · payments will queue');
  };

  const reset = () => {
    setTxs([]);
    setOnline(false);
    failedOnce.current.clear();
    seq.current = 1;
    setLog(['✈ cruising at 35,000 ft · no network']);
  };

  const queued = txs.filter((t) => t.status !== 'synced').length;
  const total = txs.reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm">
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${online ? 'bg-mint/15 text-mint' : 'bg-coral/15 text-coral'}`}>
            {online ? '📶 online' : '📵 offline'}
          </span>
          <span className="text-muted">{online ? 'on the ground' : '35,000 ft'}</span>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted">
          <input type="checkbox" checked={flaky} onChange={(e) => setFlaky(e.target.checked)} className="accent-[var(--accent)]" />
          flaky network
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ITEMS.map((item) => (
          <button
            key={item.name}
            type="button"
            onClick={() => pay(item)}
            className="rounded-2xl border border-line bg-black/20 p-3 text-left transition hover:border-accent/50 hover:bg-sel"
          >
            <span className="text-2xl" aria-hidden>{item.icon}</span>
            <span className="mt-1 block text-sm font-bold">{item.name}</span>
            <span className="text-xs text-muted">₹{item.amount.toLocaleString('en-IN')} · tap to pay</span>
          </button>
        ))}
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between text-xs text-muted">
          <span>Device queue · {queued} waiting</span>
          <span>₹{total.toLocaleString('en-IN')} total</span>
        </div>
        <div className="flex min-h-12 flex-wrap gap-2 rounded-2xl border border-dashed border-line p-2">
          {txs.length === 0 && <span className="px-1 py-1.5 text-xs text-muted">Tap an item to make a payment.</span>}
          {txs.map((t) => (
            <span
              key={t.id}
              className={`pop-in rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold ${
                t.status === 'synced'
                  ? 'bg-mint/15 text-mint'
                  : t.status === 'retry'
                    ? 'bg-coral/15 text-coral'
                    : t.status === 'syncing'
                      ? 'bg-sky/20 text-sky'
                      : 'bg-accent/15 text-accent'
              }`}
            >
              {t.id} ₹{t.amount} {t.status === 'synced' ? '✓' : t.status === 'retry' ? '↻' : t.status === 'syncing' ? '…' : '⏳'}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {online ? (
          <button type="button" onClick={takeOff} disabled={syncing} className="ds-btn ds-btn--ghost">✈ Take off</button>
        ) : (
          <button type="button" onClick={land} disabled={txs.length === 0} className="ds-btn ds-btn--primary">🛬 Land and sync</button>
        )}
        <button type="button" onClick={reset} disabled={syncing} className="ds-btn ds-btn--ghost">Reset</button>
      </div>

      <div ref={logRef} className="ds-log h-36 overflow-y-auto text-muted" aria-live="polite">
        {log.map((l, i) => (
          <div key={i} className={l.includes('✓') ? 'text-mint' : l.includes('retry') ? 'text-coral' : ''}>{l}</div>
        ))}
      </div>
    </div>
  );
}
