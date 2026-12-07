import Image from 'next/image';
import DemoFrame from '@/components/site/DemoFrame';
import PosDemo from '@/components/site/PosDemo';
import KeywardDemo from '@/components/site/KeywardDemo';
import TrainDemo from '@/components/site/TrainDemo';
import AgentsDemo from '@/components/site/AgentsDemo';
import ContactForm from '@/components/site/ContactForm';
import TerminalSection from '@/components/site/TerminalSection';
import HeroPipeline from '@/components/site/HeroPipeline';
import ExperienceSection from '@/components/site/ExperienceSection';
import SideProjects from '@/components/site/SideProjects';
import SkillsSection from '@/components/site/SkillsSection';
import { profile } from '@/lib/profile';

const CV = '/Aman-Chandel-Resume.pdf';

const STARS = Array.from({ length: 24 }, (_, i) => ({
  x: (i * 37.7) % 100,
  y: (i * 61.3) % 100,
  s: i % 7 === 0 ? 2.5 : i % 3 === 0 ? 1.6 : 1,
  d: (i % 9) * 0.4,
}));

const personLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  alternateName: profile.handle,
  url: profile.site,
  image: `${profile.site}/aman.jpg`,
  jobTitle: 'Engineering Leader',
  worksFor: { '@type': 'Organization', name: 'Cloudastra' },
  address: { '@type': 'PostalAddress', addressLocality: 'Delhi', addressCountry: 'IN' },
  sameAs: [profile.github, profile.linkedin],
  knowsAbout: ['Engineering leadership', 'Data platforms', 'MLOps', 'Python', 'TypeScript', 'React', 'Kubernetes', 'Payments'],
};

function Arch({ lines }: { lines: string }) {
  return <pre className="ds-log overflow-x-auto whitespace-pre text-[11px] text-sky">{lines}</pre>;
}

function Code({ children }: { children: string }) {
  return <pre className="ds-log mt-3 overflow-x-auto whitespace-pre text-[11px] text-fg">{children}</pre>;
}

function Notes({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 space-y-1 text-sm text-muted">
      {items.map((i) => <li key={i}>· {i}</li>)}
    </ul>
  );
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />

      <header className="sticky top-0 z-40 border-b border-line bg-side/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5">
          <a href="#top" className="flex min-w-0 items-center gap-3">
            <Image src="/aman.jpg" alt="" width={36} height={36} priority className="shrink-0 rounded-full border border-accent/40" />
            <span className="min-w-0">
              <h1 className="truncate text-sm font-bold leading-tight">{profile.name}</h1>
              <span className="block truncate text-xs text-muted">Eng Leader · 12+ yrs<span className="hidden sm:inline"> · 2× VP Technology</span></span>
            </span>
          </a>
          <nav className="flex shrink-0 items-center gap-2">
            <span className="hidden rounded-full bg-mint/15 px-3 py-1 text-xs font-bold text-mint lg:inline">● Open to Staff / Principal / Eng Leadership</span>
            <a href="#terminal" className="hidden rounded-lg px-2 py-1 text-xs font-semibold text-muted hover:bg-line/50 md:inline">▶ Terminal</a>
            <a href="#contact" className="ds-btn ds-btn--ghost !px-3 !py-2 text-xs">Contact</a>
            <a href={CV} className="ds-btn ds-btn--primary !px-3 !py-2 text-xs" download>CV ↓</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <div className="band">
          <section className="relative overflow-hidden">
            <div className="pointer-events-none absolute inset-0" aria-hidden>
              {STARS.map((s, i) => (
                <span
                  key={i}
                  className="absolute rounded-full bg-fg/40"
                  style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s }}
                />
              ))}
            </div>
            <div className="relative mx-auto max-w-6xl px-5">
              <HeroPipeline cv={CV} linkedin={profile.linkedin} />
            </div>
          </section>
        </div>

        <div className="band">
          <DemoFrame
            id="train"
            chapter="Chapter 1"
            year="2026"
            company="inclue"
            title="Train a model, right here"
            story={<p>My game&apos;s reviewers judge AI clues. A model learns from them. <span className="text-fg">Try it.</span></p>}
            proof={['368 real clues, 241 kept', 'Built from scratch']}
            how={
              <>
                <Arch lines={`clue text ─▶ tokenize ─▶ bag of words ─▶ w·x + b ─▶ sigmoid ─▶ keep?
                                              ▲
                       gradient descent on cross-entropy loss`} />
                <Code>{`for (const [x, y] of data) {
    const p = sigmoid(dot(w, x) + b)
    const err = p - y
    w = w.map((wi, i) => wi - lr * err * x[i])
    b -= lr * err
  }`}</Code>
                <Notes items={['Always beat a dumb baseline first, write the number down', 'Split by answer, not by row, so tests are honest', 'Test set opened once, at the end']} />
              </>
            }
          >
            <TrainDemo />
          </DemoFrame>
        </div>

        <div className="band">
          <DemoFrame
            id="keyward"
            wide
            chapter="Chapter 2"
            year="2023 – now"
            company="Cloudastra · Key Ward"
            title="Ask in plain English, get a data pipeline"
            story={<p>I built the ETL, the node canvas and the assistant. <span className="text-fg">Pick a goal.</span></p>}
            proof={['190+ MCP tools', 'Nothing runs without approval']}
            how={
              <>
                <Arch lines={`SSO (Keycloak / OIDC)
     │
  Hub (Superset, React) ── assistant drawer ── render_ui cards
     │ proxy, per-tenant key                    ▲
     ▼                                          │
  Assistant backend ─▶ Claude ─▶ MCP server (FastMCP, 190+ tools)
                                 hub · pipelines · data mgmt · mlflow · storage
                                     │
                                     ▼
  Pipeline backend (FastAPI + dlt) ─▶ RQ worker ─▶ destinations
    source → transformers[] → destination        postgres · grist · hub · s3
    retries · timeouts · status · webhook ──▶ Hub sync record
                                     ▲
  Data management (Grist) ◀── sync ──┘   notebooks: JupyterLite · marimo`} />
                <Code>{`{
    "source_type": "sql_database",
    "transformers": [
      { "type": "filter", "order": 1, "enabled": true },
      { "type": "ml_model_inference", "order": 2 }
    ],
    "destination_type": "grist",
    "runtime_config": { "max_retries": 3, "timeout_seconds": 3600 }
  }`}</Code>
                <Notes items={['Each node gets its schema from a registry: get → validate → save', 'Runs stream progress over WebSocket; sessions in Redis for many replicas', 'Self-heal: read logs, snapshot, patch, rerun, write a note', 'GKE, Helm, ArgoCD; one cluster per tenant or shared']} />
              </>
            }
          >
            <KeywardDemo />
          </DemoFrame>
        </div>

        <div className="band">
          <DemoFrame
            id="agents"
            chapter="Chapter 3"
            year="2026"
            company="autopilot"
            title="AI agents that ask before they act"
            story={<p>Agents run my job search. They draft, I approve. <span className="text-fg">Paste a role.</span></p>}
            proof={['Approval inbox', 'Kill switch']}
            how={
              <>
                <Arch lines={`n8n schedule ─▶ Scout ─▶ Matcher ─▶ Applier ─▶ Notes inbox
                                                       │
                                           you: approve / reject
                                                       │
                                    Follow-up ◀── approved
               every step ─▶ ledger.db      pause.sh ─▶ kill switch`} />
                <Code>{`if (paused(agent)) return log('paused')
  const draft = await applier.draft(job)
  await notes.inbox.add(draft, { needs: 'approval' })
  // nothing is sent until a human approves`}</Code>
                <Notes items={['This demo scores keywords in your browser', 'The real agents run on n8n, behind the same approval gate']} />
              </>
            }
          >
            <AgentsDemo />
          </DemoFrame>
        </div>

        <div className="band">
          <DemoFrame
            id="pos"
            chapter="Chapter 4"
            year="2016"
            company="Mswipe"
            title="Payments that work at 35,000 ft"
            story={<p>Card payments with no network, synced on landing. <span className="text-fg">Pay, then land.</span></p>}
            proof={['Vistara, Jet Airways', 'No lost or double payments']}
            how={
              <>
                <Arch lines={`tap card ─▶ local queue (device) ─▶ online? ── no ─▶ wait
                                    │ yes
                                    ▼
                       POST /tx  (Idempotency-Key = tx id)
                          │ timeout            │ 200
                          ▼                    ▼
                retry, backoff ×2         mark synced`} />
                <Code>{`async function send(tx) {
    for (let n = 0; ; n++) {
      const ok = await post('/tx', tx, { idem: tx.id })
      if (ok) return markSynced(tx)
      await sleep(400 * 2 ** n)
    }
  }`}</Code>
                <Notes items={['Idempotency key: retries never charge twice', 'Exponential backoff: no retry storm on landing', 'Queue persisted on device first, network second']} />
              </>
            }
          >
            <PosDemo />
          </DemoFrame>
        </div>

        <div className="band">
          <ExperienceSection />
        </div>

        <div className="band">
          <SideProjects />
        </div>

        <div className="band">
          <SkillsSection />
        </div>

        <div className="band">
          <TerminalSection />
        </div>

        <div className="band">
          <section id="contact" className="mx-auto max-w-6xl px-5">
            <div className="ds-card grid gap-8 p-6 md:grid-cols-2 md:p-10">
              <div>
                <p className="ds-eyebrow">Contact</p>
                <h2 className="font-heading mt-3 text-2xl font-bold md:text-3xl">Hiring for something hard?</h2>
                <p className="mt-3 text-muted">Staff, Principal or Eng Leadership roles.</p>
                <ul className="mt-6 space-y-2 text-sm">
                  <li><a href={`mailto:${profile.email}`} className="text-accent hover:underline">{profile.email}</a></li>
                  <li><a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-accent">LinkedIn · aman0x</a></li>
                  <li><a href={profile.github} target="_blank" rel="noopener noreferrer" className="hover:text-accent">GitHub · aman0x</a></li>
                  <li className="text-muted">{profile.location}</li>
                </ul>
              </div>
              <ContactForm />
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-xs text-muted">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span className="flex gap-4">
            <a href={CV} download className="hover:text-accent">CV</a>
            <a href="/notes" className="hover:text-accent">Notes</a>
            <a href="#terminal" className="hover:text-accent">▶ Terminal</a>
          </span>
        </div>
      </footer>
    </>
  );
}
