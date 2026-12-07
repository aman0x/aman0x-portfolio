export const roles = [
  { company: 'Cloudastra', role: 'Senior Full Stack Engineer', period: '2023 – now', place: 'Noida', line: 'Key Ward data platform + 4 client products.' },
  { company: 'Siloho', role: 'VP Technology', period: '2021 – 2023', place: 'Goa', line: 'AI interior design, 3D renders. Team to 12+.' },
  { company: 'ftcash', role: 'VP Technology', period: '2019 – 2021', place: 'Mumbai', line: 'Payments and lending. Team to 40+.' },
  { company: 'Eros Now', role: 'Senior Software Developer', period: '2018 – 2019', place: 'Mumbai', line: 'Streaming. PHP → Python APIs.' },
  { company: 'Mswipe', role: 'Senior Software Engineer', period: '2016 – 2018', place: 'Mumbai', line: 'In-flight POS, offline sync.' },
  { company: 'Qtriangle', role: 'Software Engineer', period: '2014 – 2016', place: 'Noida', line: 'E-commerce platforms.' },
];

export type Skill = { name: string; since: number; at: string[]; log: [string, string][]; demo?: { href: string; label: string } };

export const skillGroups: { group: string; items: Skill[] }[] = [
  {
    group: 'AI & data',
    items: [
      { name: 'DLT pipelines', since: 2023, at: ['Cloudastra'], log: [['Cloudastra', 'Multi-tenant pipelines, custom transformers'], ['Cloudastra', 'Connectors for SQL, REST and Python']], demo: { href: '#keyward', label: 'Build a pipeline' } },
      { name: 'MCP / AI assistants', since: 2023, at: ['Cloudastra', 'autopilot', 'inclue'], log: [['Cloudastra', 'Assistant that builds pipelines from chat'], ['autopilot', 'Job + growth agents, I approve'], ['inclue', 'Claude Code skills write stories + posters']], demo: { href: '#agents', label: 'Run the agents' } },
      { name: 'MLflow', since: 2023, at: ['Cloudastra'], log: [['Cloudastra', 'Experiment tracking + model registry']] },
      { name: 'Spark', since: 2023, at: ['Cloudastra'], log: [['Cloudastra', 'Data processing in Key Ward']] },
      { name: 'Superset', since: 2023, at: ['Cloudastra'], log: [['Cloudastra', 'Custom React/TS plugins'], ['Cloudastra', 'Dashboards from GitHub, Jira, SonarQube']] },
      { name: 'Local AI', since: 2025, at: ['inclue'], log: [['inclue', 'Art, voice and stories made on my machine'], ['inclue', 'Ollama, ComfyUI, n8n pipelines']] },
      { name: 'Model training', since: 2023, at: ['inclue', 'ModelCraft'], log: [['inclue', 'Clue-quality model from reviewer labels'], ['ModelCraft', 'PyTorch floor-plan segmentation']], demo: { href: '#train', label: 'Train one now' } },
    ],
  },
  {
    group: 'Backend',
    items: [
      { name: 'Python', since: 2018, at: ['Eros Now', 'ftcash', 'Siloho', 'Cloudastra'], log: [['Eros Now', 'Moved APIs from PHP to Python'], ['ftcash', 'Billing engine + loan system'], ['Siloho', 'Django backend for 3D design'], ['Cloudastra', 'Pipelines, Flask APIs']] },
      { name: 'Django', since: 2019, at: ['ftcash', 'Siloho', 'Cloudastra'], log: [['ftcash', 'Payments and lending APIs'], ['Siloho', 'App + internal tools'], ['Cloudastra', 'NBFC lending platform']] },
      { name: 'FastAPI / Flask', since: 2023, at: ['Cloudastra', 'ModelCraft'], log: [['Cloudastra', 'Key Ward services'], ['ModelCraft', 'Floor plan → walls, doors, rooms API']] },
      { name: 'PostgreSQL', since: 2019, at: ['ftcash', 'Siloho', 'Cloudastra', 'Notes'], log: [['ftcash', 'Loans and billing data'], ['Siloho', 'Main database'], ['Cloudastra', 'Platform + client apps'], ['Notes', 'Neon Postgres']] },
      { name: 'Queues & workers', since: 2016, at: ['Mswipe', 'Eros Now', 'Cloudastra', 'autopilot'], log: [['Mswipe', 'Offline flight payments, synced on landing'], ['Eros Now', 'RabbitMQ for bulk data'], ['Cloudastra', 'Temporal + Celery workflows'], ['autopilot', 'n8n schedules run the agents']], demo: { href: '#pos', label: 'Try the offline queue' } },
      { name: 'PHP', since: 2014, at: ['Qtriangle', 'Mswipe', 'Eros Now'], log: [['Qtriangle', 'E-commerce platforms'], ['Mswipe', 'POS platform'], ['Eros Now', 'Legacy APIs, then migrated']] },
    ],
  },
  {
    group: 'Frontend',
    items: [
      { name: 'TypeScript', since: 2023, at: ['Cloudastra', 'Notes'], log: [['Cloudastra', 'Superset plugins, travel app'], ['Notes', 'Notes app + this site']] },
      { name: 'React', since: 2023, at: ['Cloudastra', 'inclue', 'Notes'], log: [['Cloudastra', 'Pipeline canvas, dashboards'], ['inclue', 'Party game + Android app'], ['Notes', 'Editor, drawings, offline cache']] },
      { name: 'Next.js', since: 2023, at: ['Cloudastra', 'Notes'], log: [['Cloudastra', 'Travel booking frontend'], ['Notes', 'aman0x.com/notes + this site']] },
      { name: 'Vue', since: 2018, at: ['Eros Now', 'Siloho'], log: [['Eros Now', 'Streaming frontend'], ['Siloho', 'Design app + tools']] },
      { name: 'D3 / ECharts', since: 2023, at: ['Cloudastra'], log: [['Cloudastra', 'Real-time charts in Superset']] },
      { name: 'Three.js / Blender', since: 2021, at: ['Siloho', 'ModelCraft', 'inclue'], log: [['Siloho', 'Blender + Unity render servers'], ['ModelCraft', 'Floor plan → live 3D, Blender LiveLink'], ['inclue', '3D scenes with react-three-fiber']] },
    ],
  },
  {
    group: 'Platform',
    items: [
      { name: 'Kubernetes / GKE', since: 2023, at: ['Cloudastra'], log: [['Cloudastra', 'Key Ward runs on GKE']] },
      { name: 'Docker', since: 2021, at: ['Siloho', 'Cloudastra', 'ModelCraft'], log: [['Siloho', 'Render servers'], ['Cloudastra', 'All services'], ['ModelCraft', 'Docker Compose stack']] },
      { name: 'Helm / ArgoCD', since: 2023, at: ['Cloudastra'], log: [['Cloudastra', 'GitOps deploys']] },
      { name: 'Keycloak / OIDC', since: 2023, at: ['Cloudastra'], log: [['Cloudastra', 'SSO for platform + lending app'], ['Cloudastra', 'BFF proxy for credentials']] },
      { name: 'Vercel / Firebase', since: 2025, at: ['Notes', 'inclue'], log: [['Notes', 'Notes + this site on Vercel'], ['inclue', 'Firebase storage, Firestore, auth']] },
    ],
  },
  {
    group: 'Leadership',
    items: [
      { name: 'Hiring', since: 2019, at: ['ftcash', 'Siloho'], log: [['ftcash', 'Hired and trained 40+'], ['Siloho', 'Built a 12+ team from zero']] },
      { name: 'Team building (40+)', since: 2019, at: ['ftcash', 'Siloho'], log: [['ftcash', 'Cross-functional team of 40+'], ['Siloho', 'Mentoring + performance reviews']] },
      { name: 'Roadmaps', since: 2019, at: ['ftcash', 'Siloho'], log: [['ftcash', 'Roadmap tied to business goals'], ['Siloho', 'Tech vision for the platform']] },
      { name: 'Estimation', since: 2019, at: ['ftcash', 'Siloho', 'Cloudastra'], log: [['ftcash', '20+ features on schedule'], ['Siloho', 'Estimates + priorities'], ['Cloudastra', 'Planning client delivery']] },
    ],
  },
];

export const timeline = [
  { name: 'Qtriangle', from: 2014, to: 2016 },
  { name: 'Mswipe', from: 2016, to: 2018.8 },
  { name: 'Eros Now', from: 2018.8, to: 2019.8 },
  { name: 'ftcash', from: 2019.8, to: 2021.7 },
  { name: 'Siloho', from: 2021.7, to: 2023.8 },
  { name: 'Cloudastra', from: 2023.8, to: 2027 },
];



export const jobLogs: Record<string, { about: string; dates: string; stack: string[]; commits: string[] }> = {
  Cloudastra: {
    about: 'Product studio. I build client platforms end to end.',
    dates: "Nov '23 – now",
    stack: ['Python', 'React', 'TypeScript', 'Spark', 'GKE', 'MLflow'],
    commits: [
      'feat(keyward): multi-tenant DLT pipelines + custom transformers',
      'feat(keyward): LakeFS data versioning and rollbacks',
      'feat(keyward): MLflow experiment tracking',
      'feat(superset): React/TS plugins with ECharts + D3',
      'sec: BFF proxy for tenant credentials',
      'feat(clients): lending, health claims, travel, fashion apps',
    ],
  },
  Siloho: {
    about: 'AI interior design. Design your home, get a 3D render.',
    dates: "Sep '21 – Oct '23",
    stack: ['Django', 'Vue', 'PostgreSQL', 'Blender', 'Unity'],
    commits: [
      'chore(team): hired and led 12+ engineers',
      'feat: roadmap and tech vision',
      'feat(render): Blender + Unity servers, renders in seconds',
      'refactor: Vue + Django architecture for app and tools',
    ],
  },
  ftcash: {
    about: 'Payments and loans for micro-merchants and SMEs.',
    dates: "Oct '19 – Sep '21",
    stack: ['Python', 'Django', 'Razorpay', 'ICICI'],
    commits: [
      'chore(team): hired and trained 40+ engineers',
      'feat(billing): mobile invoicing engine',
      'feat(payments): Razorpay + ICICI gateways',
      'feat(lending): daily-DPD loan system + credit checks',
      'release: 20+ features on schedule',
    ],
  },
  'Eros Now': {
    about: 'Video streaming platform.',
    dates: "Nov '18 – Oct '19",
    stack: ['Python', 'PHP', 'Vue', 'RabbitMQ', 'MongoDB'],
    commits: [
      'refactor(api): PHP → Python backend',
      'perf: RabbitMQ + MongoDB for bulk data',
    ],
  },
  Mswipe: {
    about: 'POS and payment acceptance.',
    dates: "Jan '16 – Oct '18",
    stack: ['PHP', 'MySQL', 'Queues'],
    commits: [
      'feat(pos): offline stock + high-volume transactions',
      'feat(sync): queue that syncs flight payments on landing',
      'feat: onboarded Vistara, Jet Airways, CCD',
    ],
  },
  Qtriangle: {
    about: 'E-commerce development.',
    dates: "Jan '14 – Jan '16",
    stack: ['PHP', 'MySQL', 'JavaScript'],
    commits: ['feat: e-commerce for Common Floor, Naaptol, Supporthjelpen'],
  },
};

export const sideProjects = [
  {
    name: 'inclue',
    tag: 'party game + story library',
    href: 'https://inclue.in',
    demo: '#train',
    stack: ['React 19', 'Vite', 'Capacitor', 'Firebase', 'Three.js', 'Ollama'],
    commits: [
      'feat: party card game, web + Android',
      'feat(stories): narrated stories, scenes animate on scroll',
      'feat(gen): art, voice, posters made locally',
      'feat(ml): clue-quality model from reviewer labels',
    ],
  },
  {
    name: 'Notes',
    tag: 'my notebook, web + Mac',
    href: '/notes',
    stack: ['Next.js', 'TypeScript', 'Neon Postgres', 'Excalidraw', 'Electron'],
    commits: [
      'feat: projects → pages → blocks',
      'feat: checklists, reminders, tables, drawings',
      'feat(offline): local cache, syncs back',
      'feat(desktop): Mac app',
      'feat(inbox): approvals for my agents',
    ],
  },
  {
    name: 'autopilot',
    tag: 'agents that ask first',
    demo: '#agents',
    stack: ['Node', 'n8n', 'SQLite', 'Telegram'],
    commits: [
      'feat(jobs): scout, applier, follow-up agents',
      'feat(inclue): SEO, content, video, poster agents',
      'feat: drafts go to Notes, I approve',
      'sec: secrets in Keychain, kill switch, action ledger',
    ],
  },
  {
    name: 'ModelCraft',
    tag: 'floor plan → 3D',
    stack: ['FastAPI', 'PyTorch', 'React', 'Three.js', 'Blender'],
    commits: [
      'feat(ml): detect walls, doors, rooms (CubiCasa)',
      'feat: 2D editor + live 3D view',
      'feat(blender): LiveLink over WebSocket',
      'chore: v1 OpenCV + Django → v3 FastAPI',
    ],
  },
];
