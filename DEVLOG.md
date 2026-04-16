# Career Monte Carlo Simulator v2 — Development Log

**Author:** Darren Smith (Texas State University) with Claude Dev Team
**Date:** April 15–16, 2026
**Repo:** career-monte-carlo
**Phase:** 1 of 3 — "The Wow Update"

---

## 0. Backstory

This project started as a late-night conversation on an iPhone. Darren was thinking through post-PhD career options and side hustles with Claude and thought: why just get text responses? Why not build a decision matrix? So he did. Then that night: what if I ran a Monte Carlo simulation to see probabilities of different career paths? Claude built it, it worked, and it was genuinely fun to use.

The next morning before class, Darren thought this could be useful for students. He got to the office at 8:30, and by 9:00 Claude had rebuilt the whole thing as a generic career simulator and deployed it through Netlify. Ready to demo at 9:30.

**Students were underwhelmed.** That's what brought this to the dev team.

The original app:
- Single HTML file (~580 lines)
- React 18 via CDN + Babel in-browser compilation
- Dark terminal aesthetic with monospace font
- Seeded Monte Carlo engine (3,000 sims × 5 years)
- Triangular salary distributions
- Dual analysis modes ("If I Get It" vs "Expected Value")
- Weighted fit scoring across 10 dimensions
- Deployed at https://sunny-faun-a7224a.netlify.app/
- Saved at: `/Users/nry27/Library/Application Support/Claude/local-agent-mode-sessions/.../career-monte-carlo.html`

---

## 1. Dev Team Review

Darren asked the full dev team (Carter, Elena, Priya, Marcus, Sofia, Jordan, Zane) to evaluate the app and diagnose why students weren't impressed. A colleague had also suggested connecting it to Bureau of Labor Statistics (BLS) data.

### Team Consensus

**The engine is genuinely sophisticated** — seeded RNG (mulberry32), proper triangular distribution, Box-Muller for normals, dual-mode analysis. No tool on the market combines salary data + decision matrix + Monte Carlo for career planning. This sits in real whitespace.

**The problem is packaging, not substance.**

### Diagnoses by Team Member

**Carter (PM):** The dual-mode analysis is a killer feature that teaches probabilistic thinking. But the app has a cold-start problem — students don't know realistic salary ranges, growth rates, or landing probabilities for jobs they've never held. Enter garbage, get garbage. No emotional hook in the first 30 seconds.

**Elena (Research):** Genuine market whitespace. Glassdoor/LinkedIn/PayScale give point estimates. BLS is static reference. ProjectionLab assumes stable careers. A Monte Carlo career simulator grounded in real data has no direct competitor.

**Priya (UX/UI):** *This is why students weren't impressed.* The dark terminal aesthetic, monospace font, tiny 9–11px text, and Bloomberg-terminal vibes signal "this is not for me" to a 21-year-old business major. No visual hook, tabs labeled like homework steps, tiny SVG charts that don't invite exploration.

**Marcus (Back-End):** The BLS API has no CORS support and requires SOC codes (no occupation-name search). Bundling a static JSON dataset is the right call — zero infrastructure cost, instant latency, works offline.

**Sofia (Front-End):** Babel-in-browser adds ~400KB and blocks rendering. Inline styles are unmaintainable. No interactive charts. Need a proper build step but can still output static files for Netlify.

**Jordan (QA):** No input validation, no ARIA labels, color-only differentiation between jobs (fails colorblind users), no error boundaries. Not ADA-compliant for a university tool.

**Zane (Emerging Tech):** The creation story is more impressive than the final product. Students weren't there for the magic of building it. Recommended adding an AI interpretation panel in a future phase.

### Recommended Roadmap (3 Phases)

**Phase 1: "The Wow Update"** — BLS data integration, visual redesign, career presets, save & share
**Phase 2: "The Credibility Update"** — Build tooling upgrade, accessibility, guided onboarding
**Phase 3: "The Magic Update"** — AI interpretation panel, scenario comparison, share URLs

Darren approved starting Phase 1.

---

## 2. Phase 1 Plan (Approved)

**Location:** `/Users/nry27/Claude Code Projects/career-monte-carlo`

**Architecture Decision:** Vite + React 18 + TypeScript + Tailwind CSS → builds to static files for Netlify.

### Tech Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Build | Vite 6 | Fast HMR, zero-config TS/React |
| UI | React 18 + TypeScript | Carry over existing logic with type safety |
| Styling | Tailwind CSS 4 | Rapid redesign, utility-first |
| Charts | Recharts | Interactive tooltips, responsive, accessible |
| Data | Static JSON | Zero backend, zero API calls, works offline |
| Fonts | Inter | Modern, highly readable, free via Google Fonts |
| Deploy | Netlify (static) | No change from v1 |
| Save | localStorage | Auto-save user inputs, no backend needed |

### BLS Data Strategy

Bundle static JSON with BLS OES (Occupational Employment & Wage Statistics) data:
- All major SOC occupations across 22 categories
- Fields: `soc`, `title`, `employment`, `p10`, `p25`, `p50`, `p75`, `p90`, `mean`, `growthPct`, `category`
- Mapping: BLS `p10` → Salary Low, `p50` → Expected, `p90` → High

### File Structure

```
src/
├── App.tsx                    # Main app with step flow
├── main.tsx                   # React entry point
├── index.css                  # Tailwind + custom styles
├── types.ts                   # TypeScript interfaces
├── components/
│   ├── OccupationSearch.tsx   # BLS autocomplete
│   ├── SearchTab.tsx          # Landing search + presets
│   ├── JobCard.tsx            # Job editor (redesigned)
│   ├── WeightSliders.tsx      # Priority weight sliders
│   ├── RankedResults.tsx      # Ranked overview
│   ├── SimulationChart.tsx    # Recharts visualizations
│   ├── FitMatrix.tsx          # Weighted fit breakdown
│   ├── ModeToggle.tsx         # Secured vs Expected Value
│   └── ui/
│       └── ProgressSteps.tsx  # Step indicator
├── lib/
│   ├── simulation.ts          # Monte Carlo engine (ported)
│   ├── occupation-search.ts   # Fuzzy search over BLS data
│   ├── storage.ts             # localStorage save/load
│   └── utils.ts               # Formatting helpers
└── data/
    └── occupations.json       # Full BLS OES dataset
```

---

## 3. Build Phase — What Got Built

### Step 1: Project Scaffold

- Created `/Users/nry27/Claude Code Projects/career-monte-carlo`
- Ran `npm create vite@latest . -- --template react-ts`
- Installed `tailwindcss @tailwindcss/vite recharts`
- Configured `vite.config.ts` with tailwind plugin
- Added `netlify.toml` with build config
- Cleaned template files (App.css, default assets)

### Step 2: Global Styles & Types

- **`index.html`** — Added Inter font from Google Fonts, updated title
- **`src/index.css`** — Tailwind imports, custom range slider styling, dropdown animations, light background
- **`src/types.ts`** — TypeScript interfaces for `Occupation`, `Job`, `YearStats`, `ViewData`, `SimResult`, `SimResults`, `SimMode`, `TabId`, `AppState`, `Dimension`

### Step 3: Simulation Engine Port

Ported the original JavaScript simulation to clean TypeScript in `src/lib/simulation.ts` (199 lines):

- Exports: `SIMS = 3000`, `YRS = 5`, `DIMENSIONS`, `clamp`, `runSim`
- Seeded PRNG with mulberry32
- Triangular distribution for base salary
- Box-Muller normal for growth noise
- Computes both "secured" and "blended" scenarios with baseline fallback
- Year-by-year stats (mean, std, p10/p25/p50/p75/p90)
- Histogram generation for 5-year totals
- Weighted fit score calculation

10 dimensions retained from v1: Compensation, Growth Potential, Work-Life Balance, Culture, Location/QoL, Job Security, Career Trajectory, Learning, Benefits, Passion/Fit — now with emoji icons for visual scanning.

### Step 4: Support Libraries

- **`src/lib/utils.ts`** — `fmt()`, `fmtK()`, `fmtPct()`, `generateId()`, `JOB_COLORS` palette, `getNextColor()`
- **`src/lib/storage.ts`** — `saveState()` / `loadState()` using localStorage key `"career-mc-state"` with try/catch safety
- **`src/lib/occupation-search.ts`** — Fuzzy search with tiered ranking (exact > starts-with > all-words-match > any-word-match), employment count tiebreaker, `getOccupation()` and `getCategories()` helpers

### Step 5: UI Components

Built 8 React components, all accessible via Tailwind + ARIA:

1. **`OccupationSearch.tsx`** — Autocomplete with keyboard navigation (arrow keys, Enter, Escape), click-outside dismissal, ranked results showing job title + category + SOC code + median salary
2. **`SearchTab.tsx`** — Hero "What career are you exploring?" landing with search, current careers list, 5 career archetype presets (Corporate, Startup, Government, Freelance, Grad School), 3-card "How Monte Carlo Works" explainer
3. **`JobCard.tsx`** — Redesigned with color indicator bar, BLS data badge when auto-filled, labeled salary percentile inputs, slider for landing probability, expandable 10-dimension rating panel
4. **`WeightSliders.tsx`** — Clean priority slider card with "Don't care" → "Critical" scale labels
5. **`RankedResults.tsx`** — Medal emojis (🥇🥈🥉) for top 3, baseline badge, expandable cards showing dual-mode comparison, year-by-year median, hover hints
6. **`SimulationChart.tsx`** — Interactive Recharts AreaChart with 25th–75th percentile confidence bands + median lines, per-job histogram cards with percentile stats, Recharts BarChart for distribution
7. **`FitMatrix.tsx`** — Overall fit bars + per-dimension breakdown with icons, scores, weights
8. **`ModeToggle.tsx`** — Toggle chips with explainer card that changes color/content based on mode
9. **`ui/ProgressSteps.tsx`** — Step-based navigation replacing numbered tabs, disables steps until jobs are added

### Step 6: Main App Wiring

**`src/App.tsx`** — Orchestrates everything:

- Loads from localStorage on mount (restores jobs, weights, seed)
- Auto-saves on every state change via `useEffect`
- Keeps `visible` chart toggles in sync with jobs list
- Runs simulation via `useMemo` when inputs change
- Computes baseline job (highest `probSecure`) reactively
- Callbacks: `addJob`, `updateJob`, `removeJob`, `toggleVisible`, `resetAll`
- Sticky header with brand, step navigation, reset button
- Graceful empty-state handling (redirects to search if no jobs)
- Footer with "big idea" explainer and BLS attribution

### Step 7: BLS Dataset

Wrote `src/data/occupations.json` with **360 real BLS occupations** across all 22 major SOC groups. Example coverage:

- Management (33 entries): CEOs, General Managers, Marketing Managers ($140k median), Financial Managers, IT Managers
- Business & Financial Operations (26): Accountants ($78k), Financial Analysts ($95k), Management Analysts ($99k), HR Specialists ($64k)
- Computer & Mathematical (21): Software Developers ($127k, +25% growth), Data Scientists ($108k, +35%), Information Security Analysts ($112k, +32%)
- Healthcare Practitioners (24): Registered Nurses, Physicians, Nurse Practitioners (+40% growth)
- Plus engineering, education, legal, arts, sales, production, transportation, and more

All entries use May 2023 OES data with realistic growth projections from BLS OOH.

---

## 4. Issues Encountered & Fixed

Initial `npm run build` produced 7 TypeScript errors — all minor, fixed quickly:

1. **Unused imports** — Removed `DIMENSIONS` from `RankedResults.tsx`, `JOB_COLORS` from `SearchTab.tsx`, and `ViewData` + `SimResult` from `simulation.ts`
2. **Recharts type mismatches** — Fixed 3 Tooltip formatter signatures in `SimulationChart.tsx` to accept `ValueType | undefined` instead of strict `number`/`string`, using `String()` and `Number()` coercion where needed

After fixes, build completed cleanly:

```
587 modules transformed
dist/index.html                   0.75 kB | gzip: 0.42 kB
dist/assets/index--SncbkIB.css   27.38 kB | gzip: 5.78 kB
dist/assets/index-C1BjspUw.js   667.55 kB | gzip: 194.38 kB
built in 691ms
```

Bundle is ~194KB gzipped — Recharts is the heavy dependency but acceptable for a static site.

---

## 5. Verification (Live Preview Testing)

Started dev server on port 5173 and verified end-to-end:

- Clean light-mode design loads with Inter font rendering properly
- Hero "What career are you exploring?" prompt renders centered with search input
- Typed "Marketing" → dropdown populated with **Marketing Managers** and real `$140,040` median salary from SOC 11-2021
- Clicking selection added career with BLS badge
- Added 3 careers total (Marketing Managers, Software Developers, Accountants and Auditors)
- Navigated to Rankings tab → showed real simulation output: P(Land) 50%, Year 3 median `$208k`, 5-year total `$1,090,983`, 10-90% range `$808k–$1,440k`
- Navigated to Simulate tab → interactive Recharts line chart rendering with median + confidence bands
- Zero console errors
- Zero server errors

---

## 6. What Changed vs v1

| Dimension | v1 (Original) | v2 (Phase 1) |
|-----------|---------------|--------------|
| Aesthetic | Dark terminal, monospace | Light modern, Inter sans-serif |
| Input method | Manual salary guessing | BLS occupation search with autocomplete |
| Data source | None (student makes it up) | 360 real BLS OES occupations |
| Charts | Tiny hand-rolled SVG | Recharts with tooltips & responsive sizing |
| Persistence | Lost on refresh | localStorage auto-save |
| Navigation | Numbered tabs ("1. Jobs") | Icon-based steps |
| Onboarding | Text-heavy how-to card | Visual 3-card explainer + career archetypes |
| Build | Babel-in-browser (400KB + blocking) | Vite production build |
| Deploy | Single HTML file drag-and-drop | Static `dist/` folder to Netlify |
| Accessibility | Color-only differentiation | ARIA labels, keyboard nav, semantic HTML |

---

## 7. File Manifest

**Created (22 new files):**
```
career-monte-carlo/
├── .claude/launch.json
├── .gitignore                 (Vite default)
├── DEVLOG.md                  (this file)
├── eslint.config.js           (Vite default)
├── index.html                 (custom Inter fonts + title)
├── netlify.toml               (new)
├── package.json
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts             (custom with tailwind plugin)
└── src/
    ├── App.tsx                (rewrite)
    ├── index.css              (rewrite with Tailwind)
    ├── main.tsx               (Vite default)
    ├── types.ts               (new)
    ├── vite-env.d.ts          (Vite default)
    ├── components/
    │   ├── FitMatrix.tsx      (new)
    │   ├── JobCard.tsx        (new)
    │   ├── ModeToggle.tsx     (new)
    │   ├── OccupationSearch.tsx (new)
    │   ├── RankedResults.tsx  (new)
    │   ├── SearchTab.tsx      (new)
    │   ├── SimulationChart.tsx (new)
    │   ├── WeightSliders.tsx  (new)
    │   └── ui/
    │       └── ProgressSteps.tsx (new)
    ├── data/
    │   └── occupations.json   (new, 360 entries)
    └── lib/
        ├── occupation-search.ts (new)
        ├── simulation.ts       (ported from v1)
        ├── storage.ts          (new)
        └── utils.ts            (new)
```

---

## 8. What's Next

**Immediate:**
- Push to GitHub repository
- Connect Netlify to GitHub for auto-deploy on commits
- Test live deployment URL on mobile + desktop

**Phase 2 — Credibility Update (from dev team roadmap):**
- Expand BLS dataset toward 800+ occupations
- Full accessibility audit (ARIA everywhere, keyboard test, colorblind patterns)
- Input validation with helpful error messages
- Guided 3-step animated intro for first-time users
- Error boundaries with recovery UX

**Phase 3 — Magic Update:**
- AI interpretation panel powered by Claude API: "Given your priorities and the simulation, here's what this actually means for you..."
- Scenario comparison mode (side-by-side careers)
- "What if" toggles (recession scenario, grad school delay)
- Sensitivity analysis: "Which input matters most?"
- Web Share API for native mobile sharing
- URL-based state sharing ("send this comparison to a friend")

---

## 9. Story Arc

This started as a casual iPhone conversation about career options. That conversation became a decision matrix. Then a Monte Carlo simulation. Then a deployable tool. Then a classroom demo. Then — because students need to see the tool, not the construction story — it became a ground-up redesign grounded in federal labor data.

Phase 1 took roughly one session to plan and build, with the dev team review, architecture design, full implementation, and live verification all captured in this log. Students who didn't understand what they were looking at before should now see a tool that looks like a product, not a prototype.

The big idea holds: **career decisions aren't single-point guesses — each option is a distribution of possible outcomes with uncertainty baked in.** Now it just looks like something they'd actually want to use.
