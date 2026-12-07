export interface CareerRow {
  id: string;
  name: string;
  from: number;
  to: number;
  role: string;
  level: 'ic' | 'lead';
  team: number;
  products: number;
  domains: string[];
  skills: string[];
}

export const NOW = 2026.95;

export const career: CareerRow[] = [
  { id: 'cloudastra', name: 'Cloudastra', from: 2023.85, to: NOW, role: 'Senior Full Stack Engineer', level: 'ic', team: 0, products: 5, domains: ['data', 'ai', 'fintech', 'health', 'travel'], skills: ['python', 'react', 'typescript', 'spark', 'mlflow', 'lakefs', 'airbyte', 'kubernetes', 'superset', 'temporal', 'nextjs'] },
  { id: 'siloho', name: 'Siloho', from: 2021.7, to: 2023.8, role: 'VP Technology', level: 'lead', team: 12, products: 2, domains: ['3d', 'ai', 'design'], skills: ['python', 'django', 'vue', 'blender', 'unity', 'redis', 'hiring', 'leadership'] },
  { id: 'ftcash', name: 'ftcash', from: 2019.8, to: 2021.7, role: 'VP Technology', level: 'lead', team: 40, products: 2, domains: ['payments', 'fintech', 'lending'], skills: ['python', 'django', 'hiring', 'roadmaps', 'razorpay', 'leadership'] },
  { id: 'erosnow', name: 'Eros Now', from: 2018.85, to: 2019.8, role: 'Senior Software Developer', level: 'ic', team: 0, products: 1, domains: ['streaming'], skills: ['python', 'php', 'vue', 'rabbitmq', 'mongodb'] },
  { id: 'mswipe', name: 'Mswipe', from: 2016.0, to: 2018.8, role: 'Senior Software Engineer', level: 'ic', team: 0, products: 2, domains: ['payments', 'fintech'], skills: ['php', 'mysql', 'queues', 'offline-sync'] },
  { id: 'qtriangle', name: 'Qtriangle', from: 2014.0, to: 2016.0, role: 'Software Engineer', level: 'ic', team: 0, products: 3, domains: ['ecommerce'], skills: ['php', 'mysql', 'javascript'] },
];

type Op = '=' | '>' | '<' | '>=' | '<=';
interface Cond { field: string; op: Op; value: string }

export type Parsed = { ok: true; conds: Cond[] } | { ok: false; error: string };

const FIELDS = ['domain', 'skill', 'role', 'company', 'team', 'year'];

export function parse(q: string): Parsed {
  const clean = q.trim().replace(/;$/, '').replace(/\s+/g, ' ');
  if (/^(drop|delete|update|insert|truncate|alter)\b/i.test(clean)) return { ok: false, error: 'read-only replica · nice try 🙂' };
  const m = clean.match(/^select \* from career(?: where (.+))?$/i);
  if (!m) return { ok: false, error: "syntax: SELECT * FROM career WHERE …" };
  if (!m[1]) return { ok: true, conds: [] };
  const conds: Cond[] = [];
  for (const part of m[1].split(/ and /i)) {
    const c = part.trim().match(/^(\w+) ?(>=|<=|=|>|<) ?'?([\w.\- ]+?)'?$/i);
    if (!c) return { ok: false, error: `can't read "${part.trim()}"` };
    const field = c[1].toLowerCase();
    if (!FIELDS.includes(field)) return { ok: false, error: `unknown column "${field}" · try ${FIELDS.join(', ')}` };
    conds.push({ field, op: c[2] as Op, value: c[3].toLowerCase() });
  }
  return { ok: true, conds };
}

function cmp(a: number, op: Op, b: number) {
  return op === '=' ? a === b : op === '>' ? a > b : op === '<' ? a < b : op === '>=' ? a >= b : a <= b;
}

function match(r: CareerRow, c: Cond) {
  const n = Number(c.value);
  switch (c.field) {
    case 'domain': return r.domains.includes(c.value);
    case 'skill': return r.skills.includes(c.value);
    case 'role': return c.value === 'lead' || c.value === 'vp' ? r.level === 'lead' : c.value === 'ic' ? r.level === 'ic' : r.role.toLowerCase().includes(c.value);
    case 'company': return r.id === c.value.replace(/\s/g, '') || r.name.toLowerCase() === c.value;
    case 'team': return cmp(r.team, c.op, n);
    case 'year':
      if (c.op === '=') return r.from <= n + 1 && r.to >= n;
      if (c.op === '>=' || c.op === '>') return r.to > n;
      return r.from <= n;
  }
  return false;
}

export function run(conds: Cond[]) {
  const rows = career.filter((r) => conds.every((c) => match(r, c)));
  const years = rows.reduce((s, r) => s + (r.to - r.from), 0);
  return {
    rows,
    years: Math.round(years * 10) / 10,
    companies: rows.length,
    products: rows.reduce((s, r) => s + r.products, 0),
    team: rows.reduce((s, r) => Math.max(s, r.team), 0),
  };
}

export const PRESETS = [
  { label: 'everything', q: 'SELECT * FROM career' },
  { label: 'leadership', q: "SELECT * FROM career WHERE role = 'lead'" },
  { label: 'payments', q: "SELECT * FROM career WHERE domain = 'payments'" },
  { label: 'data', q: "SELECT * FROM career WHERE domain = 'data'" },
  { label: 'AI', q: "SELECT * FROM career WHERE domain = 'ai'" },
  { label: 'python', q: "SELECT * FROM career WHERE skill = 'python'" },
  { label: 'since 2019', q: 'SELECT * FROM career WHERE year >= 2019' },
];
