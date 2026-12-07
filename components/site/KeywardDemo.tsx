'use client';

import { useEffect, useRef, useState } from 'react';

type Cat = 'source' | 'transform' | 'model' | 'dest';
type Status = 'pending' | 'configured' | 'running' | 'completed' | 'failed' | 'patched';

interface NodeDef { cat: Cat; name: string; type: string; why: string }
interface Goal { id: string; label: string; ask: string; nodes: NodeDef[]; breaks: number | null; err: string; cause: string; chart: string; bars: number[]; barLabels: string[] }

const SOURCES: Record<string, { name: string; type: string }> = {
  cae: { name: 'CAE / MATLAB runs', type: 'matlab_source' },
  sql: { name: 'SQL database', type: 'sql_database' },
  files: { name: 'Object storage', type: 'filesystem' },
};

const GOALS: Goal[] = [
  {
    id: 'fault',
    label: 'Find faults in sensor data',
    ask: 'Which machines are failing? I have raw vibration runs.',
    nodes: [
      { cat: 'source', name: '', type: '', why: 'read every run, keep units' },
      { cat: 'transform', name: 'Data filter', type: 'filter', why: 'drop broken or empty runs' },
      { cat: 'transform', name: 'Time series extract', type: 'ts_extract', why: 'RMS, kurtosis, energy per window' },
      { cat: 'model', name: 'Fault classifier', type: 'ml_model_inference', why: 'label each run healthy / fault type' },
      { cat: 'dest', name: 'Hub dashboard', type: 'superset_dashboard', why: 'charts the team can share' },
    ],
    breaks: 2,
    err: "KeyError 'sensor_id'",
    cause: 'upstream renamed sensor_id → sensorId',
    chart: 'Runs by predicted state',
    bars: [62, 14, 9, 15],
    barLabels: ['healthy', 'bearing', 'misalign', 'imbalance'],
  },
  {
    id: 'stress',
    label: 'Predict stress from simulations',
    ask: 'Can we predict stress on new designs without running the solver?',
    nodes: [
      { cat: 'source', name: '', type: '', why: 'load meshes and results' },
      { cat: 'transform', name: 'Mesh → graph', type: 'notebook', why: 'turn each mesh into a graph' },
      { cat: 'model', name: 'Surrogate model', type: 'mlflow_model', why: 'train, track in MLflow' },
      { cat: 'model', name: 'Inference', type: 'ml_model_inference', why: 'score new designs in seconds' },
      { cat: 'dest', name: 'Hub dashboard', type: 'superset_dashboard', why: 'compare predicted vs solver' },
    ],
    breaks: 1,
    err: 'ValueError: mesh has 0 nodes (run 17)',
    cause: 'one export is empty, the filter step was missing',
    chart: 'Predicted peak stress by design',
    bars: [48, 71, 35, 88, 54],
    barLabels: ['A', 'B', 'C', 'D', 'E'],
  },
  {
    id: 'sync',
    label: 'Sync a dataset to Grist',
    ask: 'Put this dataset in a table my team can edit.',
    nodes: [
      { cat: 'source', name: '', type: '', why: 'read the Superset dataset' },
      { cat: 'transform', name: 'Map columns', type: 'map', why: 'clean names and types' },
      { cat: 'dest', name: 'Grist table', type: 'grist', why: 'editable, synced back by webhook' },
    ],
    breaks: null,
    err: '',
    cause: '',
    chart: 'Rows synced per table',
    bars: [40, 25, 35],
    barLabels: ['runs', 'sensors', 'notes'],
  },
];

const CAT_STYLE: Record<Cat, { tag: string; cls: string }> = {
  source: { tag: 'source', cls: 'border-sky/50 text-sky' },
  transform: { tag: 'transform', cls: 'border-rose/50 text-rose' },
  model: { tag: 'model', cls: 'border-accent/50 text-accent' },
  dest: { tag: 'sink', cls: 'border-mint/50 text-mint' },
};

const STATUS_STYLE: Record<Status, string> = {
  pending: 'bg-line/40 text-muted',
  configured: 'bg-sky/15 text-sky',
  running: 'bg-sky/25 text-fg',
  completed: 'bg-mint/15 text-mint',
  failed: 'bg-coral/20 text-coral',
  patched: 'bg-accent/15 text-accent',
};

type Phase = 'goal' | 'source' | 'plan' | 'building' | 'ready' | 'running' | 'failed' | 'chart' | 'done';

interface Msg { from: 'you' | 'ai'; text: string; tone?: 'ok' | 'bad' | 'heal' }

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function KeywardDemo() {
  const [phase, setPhase] = useState<Phase>('goal');
  const [goal, setGoal] = useState<Goal | null>(null);
  const [nodes, setNodes] = useState<(NodeDef & { status: Status })[]>([]);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'ai', text: 'Hi. What do you want to do with your data?' }]);
  const [tools, setTools] = useState<string[]>([]);
  const [heal, setHeal] = useState(true);
  const chatRef = useRef<HTMLDivElement>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, phase]);

  const say = (m: Msg) => setMsgs((all) => [...all, m]);
  const tool = (t: string) => setTools((all) => [...all.slice(-7), t]);
  const setStatus = (i: number, s: Status) => setNodes((all) => all.map((n, j) => (j === i ? { ...n, status: s } : n)));

  const pickGoal = (g: Goal) => {
    setGoal(g);
    say({ from: 'you', text: g.ask });
    say({ from: 'ai', text: 'Where does the data live?' });
    tool('docs.search_nodes(query)');
    setPhase('source');
  };

  const pickSource = (key: string) => {
    if (!goal) return;
    const src = SOURCES[key];
    const g = { ...goal, nodes: goal.nodes.map((n, i) => (i === 0 ? { ...n, name: src.name, type: src.type } : n)) };
    setGoal(g);
    say({ from: 'you', text: src.name });
    say({ from: 'ai', text: `Here's my plan: ${g.nodes.length} nodes. Nothing runs until you approve.` });
    tool('plan.build(intake) → confidence 0.86');
    setPhase('plan');
  };

  const approve = async () => {
    if (!goal) return;
    say({ from: 'you', text: 'Approve plan' });
    setPhase('building');
    tool('pipelines.create()');
    for (let i = 0; i < goal.nodes.length; i++) {
      if (!alive.current) return;
      setNodes((all) => [...all, { ...goal.nodes[i], status: 'pending' }]);
      await wait(260);
      tool(`get_node_schema("${goal.nodes[i].type}")`);
      await wait(200);
      tool(`validate_node_config → save_node_config`);
      setStatus(i, 'configured');
    }
    say({ from: 'ai', text: 'Pipeline is on the canvas and every node is configured. Run it?' });
    setPhase('ready');
  };

  const runFrom = async (start: number, healed: boolean) => {
    if (!goal) return;
    setPhase('running');
    tool('pipelines.run() · progress over websocket');
    for (let i = start; i < goal.nodes.length; i++) {
      if (!alive.current) return;
      setStatus(i, 'running');
      await wait(650);
      if (goal.breaks === i && !healed) {
        setStatus(i, 'failed');
        say({ from: 'ai', tone: 'bad', text: `✗ "${goal.nodes[i].name}" failed: ${goal.err}.` });
        if (heal) {
          await selfHeal(i);
        } else {
          for (let r = 1; r <= 3; r++) {
            tool(`retry ${r}/3 in 60s`);
            await wait(380);
          }
          say({ from: 'ai', tone: 'bad', text: 'Execution failed after 3 retries.' });
          setPhase('failed');
        }
        return;
      }
      setStatus(i, healed && goal.breaks === i ? 'patched' : 'completed');
      if (i === goal.nodes.length - 2 || goal.nodes.length === 1) {
        tool('hub.create_chart(draft)');
      }
      if (i === goal.nodes.length - 2) {
        say({ from: 'ai', text: `Chart ready: "${goal.chart}". Keep it on the dashboard?` });
        setPhase('chart');
        return;
      }
    }
  };

  const selfHeal = async (i: number) => {
    say({ from: 'ai', tone: 'heal', text: 'Autopilot: reading the run logs…' });
    tool('executions.logs(tail)');
    await wait(700);
    say({ from: 'ai', tone: 'heal', text: `Root cause: ${goal?.cause}. Snapshot saved, patching the node.` });
    tool('pipelines.snapshot() → node.patch()');
    await wait(700);
    say({ from: 'ai', tone: 'ok', text: 'Patched and re-running. Note added to the execution record.' });
    await runFrom(i, true);
  };

  const chartDecision = async (keep: boolean) => {
    if (!goal) return;
    say({ from: 'you', text: keep ? 'Approve chart' : 'Skip chart' });
    const last = goal.nodes.length - 1;
    setPhase('running');
    setStatus(last, 'running');
    tool(keep ? 'hub.save_chart → dashboard' : 'chart skipped');
    await wait(600);
    setStatus(last, 'completed');
    say({
      from: 'ai',
      tone: 'ok',
      text: keep
        ? `Done. Dashboard ready with 1 chart, ${(goal.bars.reduce((a, b) => a + b, 0) * 132).toLocaleString('en-IN')} records processed.`
        : 'Done. Pipeline saved, no chart added.',
    });
    setPhase('done');
  };

  const reset = () => {
    setPhase('goal');
    setGoal(null);
    setNodes([]);
    setTools([]);
    setMsgs([{ from: 'ai', text: 'Hi. What do you want to do with your data?' }]);
  };

  const max = goal ? Math.max(...goal.bars) : 1;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex min-h-[420px] flex-col rounded-2xl border border-line bg-black/25">
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <span className="text-sm font-bold">✦ Hub assistant</span>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted">
            <input type="checkbox" checked={heal} onChange={(e) => setHeal(e.target.checked)} className="accent-[var(--accent)]" />
            autopilot self-heal
          </label>
        </div>

        <div ref={chatRef} className="flex-1 space-y-2 overflow-y-auto p-3" style={{ maxHeight: 360 }} aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={`pop-in flex ${m.from === 'you' ? 'justify-end' : ''}`}>
              <p
                className={`max-w-[88%] rounded-2xl px-3 py-2 text-[13px] ${
                  m.from === 'you'
                    ? 'bg-sel text-accent'
                    : m.tone === 'bad'
                      ? 'bg-coral/10 text-coral'
                      : m.tone === 'heal'
                        ? 'bg-accent/10 text-fg'
                        : m.tone === 'ok'
                          ? 'bg-mint/10 text-mint'
                          : 'bg-card/70'
                }`}
              >
                {m.text}
              </p>
            </div>
          ))}

          {phase === 'goal' && (
            <div className="pop-in flex flex-col gap-1.5">
              {GOALS.map((g) => (
                <button key={g.id} type="button" onClick={() => pickGoal(g)} className="rounded-xl border border-line bg-card/40 px-3 py-2 text-left text-[13px] hover:border-accent/50 hover:text-accent">
                  {g.label} →
                </button>
              ))}
            </div>
          )}

          {phase === 'source' && (
            <div className="pop-in grid grid-cols-3 gap-1.5">
              {Object.entries(SOURCES).map(([k, s]) => (
                <button key={k} type="button" onClick={() => pickSource(k)} className="rounded-xl border border-line bg-card/40 px-2 py-2 text-xs hover:border-accent/50 hover:text-accent">
                  {s.name}
                </button>
              ))}
            </div>
          )}

          {phase === 'plan' && goal && (
            <div className="pop-in rounded-2xl border border-accent/40 bg-sel p-3">
              <p className="mb-2 text-xs font-bold text-accent">Plan · confidence 86%</p>
              <ol className="space-y-1 text-xs">
                {goal.nodes.map((n, i) => (
                  <li key={i}>
                    <span className="font-bold">{i + 1}. {n.name}</span> <span className="text-muted">— {n.why}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={approve} className="ds-btn ds-btn--primary !py-2 text-xs">Approve plan</button>
                <button type="button" onClick={reset} className="ds-btn ds-btn--ghost !py-2 text-xs">Start over</button>
              </div>
            </div>
          )}

          {phase === 'ready' && (
            <button type="button" onClick={() => runFrom(0, false)} className="ds-btn ds-btn--primary pop-in text-xs">▶ Run pipeline</button>
          )}

          {phase === 'failed' && (
            <button type="button" onClick={() => { setHeal(true); const i = nodes.findIndex((n) => n.status === 'failed'); selfHeal(i); }} className="ds-btn ds-btn--primary pop-in text-xs">
              Turn on autopilot and fix it
            </button>
          )}

          {phase === 'chart' && goal && (
            <div className="pop-in rounded-2xl border border-line bg-card/50 p-3">
              <p className="mb-2 text-xs font-bold">{goal.chart} <span className="font-normal text-muted">· sample data</span></p>
              <div className="flex h-24 items-end gap-2">
                {goal.bars.map((b, i) => (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1">
                    <div className="w-full rounded-t-md bg-sky/70" style={{ height: `${(b / max) * 76}px` }} />
                    <span className="text-[10px] text-muted">{goal.barLabels[i]}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => chartDecision(true)} className="ds-btn ds-btn--primary !py-2 text-xs">Approve chart</button>
                <button type="button" onClick={() => chartDecision(false)} className="ds-btn ds-btn--ghost !py-2 text-xs">Skip</button>
              </div>
            </div>
          )}

          {phase === 'done' && (
            <button type="button" onClick={reset} className="ds-btn ds-btn--ghost pop-in text-xs">↺ Try another goal</button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="relative min-h-[300px] flex-1 rounded-2xl border border-line bg-black/20 p-3 [background-image:radial-gradient(rgba(201,194,240,.12)_1px,transparent_1px)] [background-size:16px_16px]">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-bold">Data-Stream canvas</span>
            <span className="text-muted">{nodes.length ? `${nodes.filter((n) => n.status === 'completed' || n.status === 'patched').length}/${nodes.length} done` : 'empty'}</span>
          </div>
          {nodes.length === 0 ? (
            <p className="grid h-56 place-items-center text-center text-sm text-muted">Pick a goal in the chat.<br />The pipeline builds itself here.</p>
          ) : (
            <ol className="flex flex-col items-stretch gap-1.5">
              {nodes.map((n, i) => (
                <li key={i} className="pop-in">
                  <div className={`flex items-center gap-3 rounded-xl border bg-list px-3 py-2 ${n.status === 'running' ? 'border-sky shadow-[0_0_0_3px_rgba(91,157,240,.15)]' : n.status === 'failed' ? 'border-coral' : 'border-line'}`}>
                    <span className={`w-[78px] shrink-0 rounded-full border px-1.5 py-0.5 text-center text-[9px] font-bold uppercase tracking-wide ${CAT_STYLE[n.cat].cls}`}>{CAT_STYLE[n.cat].tag}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-bold">{n.name}</span>
                      <span className="block truncate font-mono text-[10px] text-muted">{n.type}</span>
                    </span>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLE[n.status]}`}>
                      {n.status === 'running' ? '● running' : n.status}
                    </span>
                  </div>
                  {i < nodes.length - 1 && <div className={`mx-auto h-2 w-px ${n.status === 'completed' || n.status === 'patched' ? 'bg-mint' : 'bg-line'}`} />}
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="ds-log min-h-24 text-muted">
          <p className="mb-1 text-[10px] uppercase tracking-widest text-accent/70">MCP tool calls</p>
          {tools.length ? tools.map((t, i) => <div key={i}>→ {t}</div>) : <div>waiting for a request</div>}
        </div>
      </div>
    </div>
  );
}
