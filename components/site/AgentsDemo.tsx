'use client';

import { useState } from 'react';

const SAMPLE_JD = `Staff Engineer, Data Platform
Lead the design of our multi-tenant data platform. Python, Spark and Kubernetes in production. Experience with MLflow, data versioning and React dashboards is a plus. You will mentor engineers and own the roadmap. Nice to have: Kafka, Terraform.`;

const HAVE: Record<string, string> = {
  python: 'Python', typescript: 'TypeScript', javascript: 'JavaScript', react: 'React', next: 'Next.js', vue: 'Vue',
  django: 'Django', flask: 'Flask', node: 'Node.js', spark: 'Spark', airbyte: 'Airbyte', mlflow: 'MLflow',
  lakefs: 'LakeFS', superset: 'Superset', kubernetes: 'Kubernetes', k8s: 'Kubernetes', gke: 'GKE', docker: 'Docker',
  argocd: 'ArgoCD', helm: 'Helm', aws: 'AWS', gcp: 'GCP', postgresql: 'PostgreSQL', postgres: 'PostgreSQL',
  mongodb: 'MongoDB', redis: 'Redis', elasticsearch: 'Elasticsearch', rabbitmq: 'RabbitMQ', celery: 'Celery',
  temporal: 'Temporal', keycloak: 'Keycloak', payments: 'Payments', lending: 'Lending', fintech: 'Fintech',
  versioning: 'Data versioning', 'multi-tenant': 'Multi-tenant', mentor: 'Mentoring', mentoring: 'Mentoring',
  hiring: 'Hiring', roadmap: 'Roadmaps', leadership: 'Leadership', lead: 'Leadership', ml: 'ML', mlops: 'MLOps',
  agents: 'AI agents', llm: 'LLMs', d3: 'D3', dashboards: 'Dashboards', blender: 'Blender', '3d': '3D',
};

const KNOWN_GAPS = ['kafka', 'terraform', 'rust', 'go', 'golang', 'java', 'scala', 'snowflake', 'databricks', 'swift', 'kotlin', 'flutter', 'azure', 'dbt', 'airflow'];

type Step = 'idle' | 'scout' | 'match' | 'draft' | 'waiting' | 'approved' | 'rejected';

const AGENTS = [
  { key: 'scout', name: 'Job Scout', does: 'reads the role' },
  { key: 'match', name: 'Matcher', does: 'scores the fit' },
  { key: 'draft', name: 'Applier', does: 'drafts a note' },
  { key: 'waiting', name: 'You', does: 'approve or not' },
];

const ORDER: Step[] = ['scout', 'match', 'draft', 'waiting'];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function analyse(jd: string) {
  const text = jd.toLowerCase();
  const toks = new Set(text.split(/[^a-z0-9+\-]+/).filter(Boolean));
  const has = new Set<string>();
  for (const [k, v] of Object.entries(HAVE)) if (toks.has(k)) has.add(v);
  const gaps = KNOWN_GAPS.filter((g) => toks.has(g));
  const total = has.size + gaps.length;
  const score = total ? Math.round((has.size / total) * 100) : 0;
  const title = jd.split('\n').find((l) => l.trim())?.trim().slice(0, 60) ?? 'this role';
  return { has: [...has], gaps, score, title };
}

export default function AgentsDemo() {
  const [jd, setJd] = useState(SAMPLE_JD);
  const [step, setStep] = useState<Step>('idle');
  const [paused, setPaused] = useState(false);
  const [ledger, setLedger] = useState<string[]>([]);
  const [result, setResult] = useState<ReturnType<typeof analyse> | null>(null);

  const log = (l: string) => setLedger((all) => [...all.slice(-12), l]);
  const busy = step === 'scout' || step === 'match' || step === 'draft';

  const run = async () => {
    if (paused) {
      log('⏸ agents paused · nothing ran');
      return;
    }
    setLedger([]);
    const r = analyse(jd);
    setStep('scout');
    log(`scout   · read "${r.title}"`);
    await wait(650);
    setStep('match');
    setResult(r);
    log(`matcher · ${r.has.length} skills match, ${r.gaps.length} gaps · ${r.score}%`);
    await wait(650);
    setStep('draft');
    log('applier · drafted note → Notes inbox');
    await wait(650);
    setStep('waiting');
    log('gate    · waiting for a human');
  };

  const decide = (ok: boolean) => {
    setStep(ok ? 'approved' : 'rejected');
    log(ok ? 'you     · approved ✓ · follow-up set for 5 days' : 'you     · rejected · draft deleted, nothing sent');
  };

  const draft = result
    ? `Hi, I saw "${result.title}". I've built this kind of thing: ${result.has.slice(0, 4).join(', ') || 'products from zero'}. ` +
      `Most recently a multi-tenant data platform at Cloudastra; before that I led teams of 40+ as VP Technology. ` +
      (result.gaps.length ? `I haven't used ${result.gaps.slice(0, 2).join(' or ')} in production, but I pick up tools fast. ` : '') +
      `Happy to talk. · Aman`
    : '';

  const stepIdx = ORDER.indexOf(step === 'approved' || step === 'rejected' ? 'waiting' : step);

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="jd" className="text-xs text-muted">1 · Paste the role you&apos;re hiring for</label>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted">
            <input type="checkbox" checked={paused} onChange={(e) => setPaused(e.target.checked)} className="accent-[var(--coral)]" />
            kill switch
          </label>
        </div>
        <textarea
          id="jd"
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          rows={4}
          className="w-full resize-none rounded-2xl border border-line bg-black/20 px-4 py-3 text-[13px] outline-none focus:border-accent/50"
        />
      </div>

      <ol className="grid grid-cols-4 gap-1.5">
        {AGENTS.map((a, i) => (
          <li
            key={a.key}
            className={`rounded-xl border px-2 py-2 text-center transition ${
              stepIdx === i && step !== 'approved' && step !== 'rejected'
                ? i === 3 ? 'border-accent bg-sel' : 'border-sky bg-sky/15'
                : stepIdx > i || step === 'approved'
                  ? 'border-mint/40 bg-mint/10'
                  : step === 'rejected' && i === 3 ? 'border-coral/50 bg-coral/10' : 'border-line'
            }`}
          >
            <span className="block text-[11px] font-bold sm:text-xs">{a.name}</span>
            <span className="hidden text-[10px] text-muted sm:block">{a.does}</span>
          </li>
        ))}
      </ol>

      <button type="button" onClick={run} disabled={busy || step === 'waiting'} className="ds-btn ds-btn--primary">
        {busy ? 'Agents working…' : '▶ Run agents'}
      </button>

      {result && stepIdx >= 1 && (
        <div className="pop-in rounded-2xl border border-line bg-black/20 p-3">
          <div className="flex items-center gap-3">
            <span className="font-heading text-3xl font-bold text-accent">{result.score}%</span>
            <span className="text-xs text-muted">keyword fit · runs in your browser, no LLM</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1 text-xs">
            {result.has.map((h) => <span key={h} className="rounded-full bg-mint/15 px-2 py-0.5 text-mint">✓ {h}</span>)}
            {result.gaps.map((g) => <span key={g} className="rounded-full bg-coral/15 px-2 py-0.5 text-coral">✗ {g}</span>)}
          </div>
        </div>
      )}

      {result && stepIdx >= 3 && (
        <div className="pop-in rounded-2xl border border-accent/40 bg-sel p-3">
          <p className="mb-1 text-xs font-bold text-accent">📝 Draft in Notes inbox</p>
          <p className="text-[13px]">{draft}</p>
          {step === 'waiting' && (
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => decide(true)} className="ds-btn ds-btn--primary">Approve</button>
              <button type="button" onClick={() => decide(false)} className="ds-btn ds-btn--ghost">Reject</button>
            </div>
          )}
        </div>
      )}

      <div className="ds-log min-h-20 text-muted" aria-live="polite">
        {ledger.length ? ledger.map((l, i) => <div key={i} className={l.includes('✓') ? 'text-mint' : ''}>{l}</div>) : <div>ledger empty</div>}
      </div>
    </div>
  );
}
