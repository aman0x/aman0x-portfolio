'use client';

import { useState, type FormEvent } from 'react';

type State = 'idle' | 'sending' | 'sent' | 'error';

export default function ContactForm() {
  const [message, setMessage] = useState('');
  const [from, setFrom] = useState('');
  const [state, setState] = useState<State>('idle');
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState('sending');
    try {
      const res = await fetch('/api/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, from: from || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setState('sent');
        setMessage('');
      } else {
        setState('error');
        setError(data?.error ?? 'Something went wrong.');
      }
    } catch {
      setState('error');
      setError('Network error.');
    }
  };

  if (state === 'sent') {
    return <p className="pop-in rounded-2xl bg-mint/10 p-4 text-mint">✓ Got it. I read everything and reply fast.</p>;
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label htmlFor="msg" className="sr-only">Message</label>
      <textarea
        id="msg"
        required
        maxLength={2000}
        rows={4}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="The role, the team, the problem…"
        className="w-full resize-none rounded-2xl border border-line bg-black/20 px-4 py-3 text-sm outline-none focus:border-accent/50"
      />
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="from" className="sr-only">Your email</label>
        <input
          id="from"
          type="email"
          maxLength={200}
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          placeholder="you@company.com"
          className="min-w-0 flex-1 rounded-full border border-line bg-black/20 px-4 py-2 text-sm outline-none focus:border-accent/50"
        />
        <button type="submit" disabled={state === 'sending' || !message.trim()} className="ds-btn ds-btn--primary">
          {state === 'sending' ? 'Sending…' : 'Send message'}
        </button>
      </div>
      {state === 'error' && <p className="text-sm text-coral">{error}</p>}
    </form>
  );
}
