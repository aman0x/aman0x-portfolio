# aman0x · Design

**The Playable Resume.** Each career chapter is a small working demo of what Aman built. Recruiters *use* it instead of reading about it.

Base: Notes design system (night-sky navy, one yellow accent, Nunito + Fraunces). Tokens live in `app/globals.css`. Never raw hex in components.

## 1. Principles
1. **10-second scan first.** The recruiter bar (name, role, years, CV, contact) is always visible.
2. **Do, don't read.** Every demo has one obvious first action, labelled with a verb.
3. **Real story, sample data.** Demo data is clearly marked "sample". No client internals.
4. **How it works.** Every demo flips to show the architecture + a short snippet.
5. **One accent per area.** Yellow = the next thing to press.
6. **Light.** No 3D or ML libraries. SVG + plain TS. Lighthouse 95+.

## 2. Page
```
┌ RecruiterBar (sticky) ──────────────────────────────────────────────┐
│ Aman Singh Chandel · Eng Leader · 12+ yrs · 2× VP   [CV] [Contact]  │
└─────────────────────────────────────────────────────────────────────┘
 Header      photo · name · role · open-to badge · CV · Contact (sticky)
 HeroPipeline "Query my career" (page starts here): SQL console + chips
             → scan/filter/aggregate → live results; click = lineage; CTAs
 Ch 1  2026  inclue      · Train a model in the browser (TrainDemo)
 Ch 2  2023  Key Ward    · Chat → plan → pipeline nodes (KeywardDemo)
 Ch 3  2026  autopilot   · Agents with an approval gate (AgentsDemo)
 Ch 4  2016  Mswipe      · Offline payment queue        (PosDemo)
 Experience  to-scale bar + vertical timeline
 Skills      tap a skill → since, where, timeline
 Terminal    in-page fun mode, loads on click
 Contact     message form (/api/message) + links
```
Desktop 1440: content `max-w-6xl`, demos are 2 columns (story left, demo right).
Mobile 390: one column, story above demo, bar collapses to name + CV.

## 3. Demos
| Demo | First action | What it shows |
|---|---|---|
| `PosDemo` | Tap an item to pay at 35,000 ft | Offline queue, retry with backoff, idempotency, sync on landing |
| `KeywardDemo` | Pick a goal | Assistant intake → plan approval → nodes on canvas → run → self-heal → chart approval; MCP tool log |
| `TrainDemo` | Label clues, then Train | Bag-of-words logistic regression, loss curve, baseline, live prediction + word weights |
| `AgentsDemo` | Paste a job, Run scout | Keyword match score, drafted note, human Approve gate, ledger log |

Shell: `DemoFrame` = eyebrow (year · company), title, one-line story, demo area, `How it works` flip.

## 4. Colors
| Token | Value | Use |
|---|---|---|
| `bg` | `#141a3a` | Page |
| `side` | `#10153a` | Recruiter bar, deep panels |
| `list` | `#1a2048` | Demo surface |
| `card` | `#232b5a` | Cards (`bg-card/40`) |
| `fg` | `#ece8ff` | Text |
| `muted` | `#a59fd6` | Secondary text |
| `line` | `rgba(201,194,240,.14)` | Borders |
| `sel` | `rgba(255,233,168,.13)` | Selected |
| `accent` | `#ffe9a8` | Primary action, active |
| `ink` | `#0b0f26` | Text on accent |
| `mint` | `#9be3c6` | Success, synced, keep |
| `sky` | `#5b9df0` | Info, data flowing |
| `coral` | `#f2726f` | Error, offline, delete |
| `rose` | `#f4a7b9` | Highlight |

## 5. Type
| Role | Font | Size |
|---|---|---|
| Base | Nunito | 15px mobile, 16px ≥640 |
| Hero name | Fraunces bold | `text-3xl` → `md:text-4xl` |
| Chapter title | Fraunces bold | `text-2xl` → `md:text-3xl` |
| Eyebrow | `.ds-eyebrow` | 11px, 800, uppercase |
| Demo UI | Nunito | `text-sm` |
| Logs, code | JetBrains Mono | `text-xs` |

Slightly larger base than Notes (portfolio is read, not worked in).

## 6. Components
| Component | Pattern |
|---|---|
| Primary button | `ds-btn ds-btn--primary` |
| Secondary | `ds-btn ds-btn--ghost` |
| Chip | `rounded-full px-2.5 py-1 text-xs font-semibold` + tint |
| Card | `rounded-2xl border border-line bg-card/40 p-4` |
| Demo surface | `ds-card` |
| Log | `font-mono text-xs bg-black/25 rounded-xl p-3` |
| Stat | number Fraunces `text-3xl text-accent`, label `text-xs text-muted` |

## 7. Motion
- Motion only after a click: queue draining, loss curve, nodes running. No idle animation.
- Respect `prefers-reduced-motion`: skip animations, show end state.

## 8. Writing
- One line per idea. Verbs on buttons ("Run pipeline", "Train", "Approve").
- Numbers over adjectives: "40+ engineers", "20+ features".

## 9. SEO
- Server-rendered page, static metadata, JSON-LD `Person`.
- `app/opengraph-image.tsx` (1200×630, navy + yellow).
- `app/sitemap.ts`, `app/robots.ts`.

## 10. Keep
- `/notes` rewrite in `next.config.ts`
- `app/api/`, `drafts/`
- Terminal is the `#terminal` section, lazy-loaded
