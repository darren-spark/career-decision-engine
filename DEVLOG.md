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

---

## 10. Phase 1.5 — Priya's Walkthrough

**Date:** April 16, 2026
**Trigger:** Darren asked Priya to take the Phase 1 build for a spin before starting Phase 2. She surfaced seven issues — some UX bugs, some modeling credibility gaps.

### Priya's findings

1. No way to remove jobs from the "Your Careers" section on the home page.
2. Career archetypes unclear — are they competing jobs or complementary modifiers?
3. Fit Matrix top bar full for a fit of 6 (should leave room for 10).
4. Rankings sort by a composite score but display Fit — a fit=5 job can rank above fit=6 because it wins on income.
5. Marketing Manager Y3 median = $158k — feels too high.
6. Grad School archetype Y3 median = $74k — makes no sense for a path without income.
7. Government benefits (pension, healthcare) invisible — only cash salary modeled.

### Team diagnosis

**Priya (UX/UI):** #1, #3, #4 are mine — missing affordance, wrong normalization, mismatch between sort key and hero number. #4 is the worst because users read what's biggest.

**Carter (PM):** #2 is a product clarity problem. Archetypes pretend to be jobs with fabricated salary bands — that's why #6 breaks. Pick a lane: (a) archetypes as *lens modifiers* applied to a real BLS job, or (b) archetypes as *curated starting points* that drop into a list of real BLS jobs. Recommended (b).

**Marcus (Back-End):** #5, #6, #7 share a root cause: the sim uses BLS `p50` (all experience levels) as the starting median and compounds growth. A new grad doesn't start at p50. Three fixes — entry-level anchor, `startYear`/stipend support, and `benefitsMultiplier` per job.

**Elena (Research):** BLS OES is cross-sectional, not longitudinal. Treating a snapshot of all working marketing managers as a new grad's trajectory is the error. Total-comp benchmarks exist (OPM federal benefits studies, BLS Employer Costs for Employee Compensation) — we just hadn't pulled them.

**Jordan (QA):** #5 and #6 are "did anyone sanity-check the output?" failures. Phase 2 needs numeric acceptance tests: e.g., "Marketing Manager at Entry, Year 3 median should fall in $75k–$105k."

**Sofia (Front-End):** #1, #3, #4 are single-session fixes. Benefits toggle is ~half day.

**Zane (Emerging Tech):** The credibility gap is where an AI interpretation panel earns its keep ("your Y3 of $158k assumes you started at the median of working marketing managers; for a new grad that'd be $75–90k"). Phase 3 territory but we should design Phase 2 data model with the hooks.

### Sequencing

Carter proposed three sprints. Darren approved after two direction calls:
- **Archetype redesign:** (b) curated occupation lists — not lens modifiers.
- **Career stage default:** Entry-level, with opt-up to Mid (p50) for experienced workers.

---

## 11. Sprint A — Quick Wins

Shipped in a single session.

| Issue | Change | File |
|-------|--------|------|
| #1 Remove chips | Added aria-labeled × button on each career chip in "Your Careers" | [SearchTab.tsx](src/components/SearchTab.tsx) |
| #3 Fit Matrix bar | Normalized against 0–10 ceiling, not max-of-set. Headline now reads `5.0/10` | [FitMatrix.tsx](src/components/FitMatrix.tsx) |
| #4 Rankings sort | Primary sort by Fit, composite income+risk as tiebreaker. Subtitle updated to "Ranked by Fit · Ties broken by Income & Risk-Adjusted Edge" | [RankedResults.tsx](src/components/RankedResults.tsx) |

**Verification:** Dev preview, live state manipulation. With Fit 8.2 vs Fit 4.4, Software Developers correctly ranked above Marketing Managers despite Marketing's higher income — old composite would have flipped this.

---

## 12. Sprint B — Archetype Retirement & Credibility Pass

### Scope lock-in

Darren challenged the archetype section outright — with 800+ BLS jobs coming in Phase 2, "Government" could be dozens of real occupations, not a fake lens. He asked: why not let users search freely, add up to ten careers (including their current role for comparison), and drop the archetypes entirely?

**Team response:**

**Priya:** Agree with the kill, but cold-start becomes a blank-page problem. Replace with (a) a "+ Create custom career" button at equal visual weight to search, and (b) a rotating "Try an example" row of real BLS jobs that shuffles on each visit.

**Carter:** This also solves #6 Grad School nonsense — no more fake archetype generating misleading numbers. Students comparing offers to their current role is a first-class use case.

**Marcus:** Cap raise 5 → 10 is clean. ~30ms/job simulation, sub-second total. localStorage still under 10KB at 10 jobs.

**Jordan:** Test surface shrinks — no preset vs. real divergence to cover.

### What shipped

| # | Change | File |
|---|--------|------|
| 1 | Cap raised 5 → 10, centralized as `MAX_JOBS` constant. Palette extended to 10 distinct colors. | [utils.ts](src/lib/utils.ts), [App.tsx](src/App.tsx) |
| 2 | Archetype grid removed. New flow: BLS search + "+ Create custom career" button + rotating "Try an example" row (4 jobs per mount) | [SearchTab.tsx](src/components/SearchTab.tsx) |
| 3 | 18-job popular entry-level pool curated from existing BLS data, diversified across sectors. Fisher-Yates shuffle, excludes already-added SOCs. | [popular-jobs.ts](src/lib/popular-jobs.ts) |
| 4 | `CareerStage` type (`entry` \| `mid` \| `senior`). Entry default. `salaryRangeForStage()` maps to BLS percentile slices: Entry p10/p25/p50 · Mid p25/p50/p75 · Senior p50/p75/p90 | [types.ts](src/types.ts), [utils.ts](src/lib/utils.ts), [JobCard.tsx](src/components/JobCard.tsx) |
| 5 | `benefitsMultiplier` per job (default 1.0). `CompView` type (`base` \| `total`). `CompToggle` component shared between Rankings and Simulate. All dollar figures scaled in view layer — simulation never re-runs. | [CompToggle.tsx](src/components/CompToggle.tsx), [RankedResults.tsx](src/components/RankedResults.tsx), [SimulationChart.tsx](src/components/SimulationChart.tsx) |

### 18-job popular pool

Curated to hit every major BLS SOC group a business undergrad might realistically explore:

- **Business/Finance (5):** Accountants · Management Analysts · Market Research Analysts · HR Specialists · Logisticians
- **Tech (5):** Software Developers · Web Developers · Systems Analysts · Data Scientists · Operations Research Analysts
- **Healthcare (2):** Registered Nurses · Dental Hygienists
- **Education/Social (2):** Elementary Teachers · School Social Workers
- **Media/Design (2):** PR Specialists · Graphic Designers
- **Engineering (1):** Civil Engineers
- **Legal (1):** Paralegals

### Verification

- Accountants at Entry: lo=$47,970 / md=$58,520 / hi=$78,000 → switched to Mid: lo=$58,520 / md=$78,000 / hi=$101,640. Stage selector drives real percentile shifts.
- Custom career at 1.30× benefits (gov-like): flipped from rank #2 to #1 when Total Comp active. 5yr total $332k → $432k.
- Rotation: first visit showed Data Scientists / RN / HR / Dental Hygienists; next visit showed Accountants / PR / Web Dev / Civil Engineers.

---

## 13. Cleanup Batch — UX Polish & Growth-Rate Correctness

After Sprint B, Darren flagged five more points.

| # | Feedback | Fix |
|---|----------|-----|
| 1 | "Refreshes on each visit" subtitle was noise | Removed |
| 2 | "BLS" badge on each chip was redundant with the page header | Removed. Kept `CUSTOM` badge for custom-built careers. |
| 3 | "P(land)" reads as jargon | Renamed everywhere: stat box reads `CHANCE YOU LAND IT`, subtitles and histogram cards read `X% chance you land it` |
| 4 | Fit Matrix "doesn't update" when priorities change | Actually mathematically correct — if all dimension scores are equal, the weighted average equals that value regardless of weights. Added an amber nudge banner that only appears when every score on every job is identical, pointing users to the Customize tab. Weight pills are now color-coded by magnitude (×10 indigo / ×5 gray / ×2 faded) so priority shifts are visible even when scores happen to be uniform. Clarified header text: "Weighted average of your dimension ratings. Score × weight for each of the 10 dimensions, normalized to a 0–10 scale." |
| 5 | Ops Research Analysts shown with 23% annual salary growth — implausible | **Root cause:** `growthPct` in the BLS dataset is 10-year *employment* growth (BLS OOH projection of how many jobs will exist), not annual salary growth. The simulation was compounding it as an annual raise. **Fix:** renamed field throughout (360 JSON entries + types: `growthPct` → `employmentGrowthPct`). Added `deriveSalaryGrowth()` that translates 10-year employment growth into a realistic annual salary growth rate: base 2.5% + demand bonus clamped to [-1.5, +2.5], yielding a 1%–5% band. JobCard now labels the input "Annual Salary Growth %" and shows the BLS context underneath: *"BLS projects X% job growth for this field over 10 years."* |

### Growth derivation examples (post-fix)

| Occupation | BLS 10-yr employment growth | Derived annual salary growth |
|---|---|---|
| Chief Executives | 3% | 2.8% |
| Marketing Managers | 6% | 3.1% |
| Operations Research Analysts | 23% | 4.8% |
| Data Scientists | 35% | 5.0% (capped) |

### Verification

- Ops Research Analyst Y3 median: **$74k** (Entry base $67k × 1.048² ≈ $74k). Passes Jordan's gut-check test.
- Fit Matrix with uniform 5/5 scores across one job: fit = 5.0, nudge visible, all weight pills equal.
- Fit Matrix with differentiated scores (8,4,6,6,5,7,7,8,4,9) and weights (10,2,8,5,5,5,5,5,5,9): fit = **6.8**, nudge disappears, ×10 and ×9 weights render in indigo, ×2 renders muted.

---

## 14. What Closed vs. What's Still Open

### Closed across Sprints A, B, and Cleanup

- ✅ Priya #1 Remove chips
- ✅ Priya #2 Archetype ambiguity (removed, replaced with real BLS + rotating examples + custom career)
- ✅ Priya #3 Fit Matrix bar normalization
- ✅ Priya #4 Rankings sort
- ✅ Priya #5 Marketing Manager $158k (Entry stage default fixes this — salary anchors at p25 not p50)
- ✅ Priya #6 Grad School nonsense (archetype removed; real grad-school modeling scheduled for Sprint C)
- ✅ Priya #7 Benefits invisible (`benefitsMultiplier` + Total Comp toggle)
- ✅ Cleanup #1–#5 (refresh subtitle, chip badge, P(land) wording, Fit Matrix reactivity, growth-rate semantics)

### Open for Sprint C

- **`startYear` + stipend support** — proper grad school / med school / law school / military delayed-earnings modeling. Needs a model extension: negative-earning years (tuition), stipend-replacement years, then post-graduation salary kicks in.
- **Jordan's numeric acceptance test suite** — punted from Sprint A, needs vitest installed. ~15 anchor tests across archetype/stage combinations to catch future regressions.
- **BLS dataset expansion** from 360 → 800+ occupations to cover full SOC taxonomy.
- **AI interpretation panel (Zane's pitch)** — Phase 3 territory but the growth-rate fix makes the data credible enough to feed into a Claude API narrative overlay.

---

## 15. File Manifest — Delta vs. Phase 1

**New files:**
- `src/lib/popular-jobs.ts` — curated 18-SOC entry-level pool with shuffle-and-exclude picker
- `src/components/CompToggle.tsx` — Base / Total Comp view toggle

**Modified:**
- `src/types.ts` — added `CareerStage`, `CompView`, `Occupation.employmentGrowthPct`, `Job.stage`, `Job.benefitsMultiplier`
- `src/lib/utils.ts` — added `MAX_JOBS`, `CAREER_STAGES`, `salaryRangeForStage()`, `deriveSalaryGrowth()`, extended color palette to 10
- `src/data/occupations.json` — field rename `growthPct` → `employmentGrowthPct` (360 entries)
- `src/App.tsx` — `compView` state, wiring through, `MAX_JOBS` enforcement
- `src/components/SearchTab.tsx` — full rewrite of landing: hero + search + custom button + rotating examples
- `src/components/JobCard.tsx` — career stage selector (BLS-backed only), benefits multiplier slider, salary-vs-employment growth labeling
- `src/components/RankedResults.tsx` — CompToggle wiring, Fit-primary sort with composite tiebreaker, P(land) rename
- `src/components/SimulationChart.tsx` — CompToggle wiring, scaled figures in view layer, P(land) rename
- `src/components/FitMatrix.tsx` — 0–10 normalization, uniform-score nudge, color-coded weight pills

**Removed:**
- Archetype grid (PRESETS array in SearchTab.tsx)
- BLS badge on career chip (redundant with page header)

---

## 16. Continuing Story

Phase 1 shipped a tool that looked like a product. Phase 1.5 made the product honest. Priya's walkthrough caught the credibility gaps that would have embarrassed us in front of students — a marketing manager making $158k in year three, a government job that looks worse than it is, a grad-school path with no concept of tuition.

The model now anchors at Entry-level BLS percentiles by default, translates employment projections into believable salary growth, and lets users see what total compensation actually looks like when pensions and healthcare are in the picture. The archetype scaffolding that helped Phase 1 demo well has been retired in favor of real occupations, a custom-career builder for current-role comparisons, and a rotating sample of 18 popular entry-level jobs that keeps the home page fresh.

Sprint C (Phase 2 proper) takes on the harder modeling work — delayed-earnings paths, expanded BLS coverage, and an automated sanity-check test suite — now that the credibility foundation is solid.

---

## 17. Sprint C — Phase 2: Tests, Delayed Earnings, and BLS Expansion

### C1 — Jordan's Numeric Acceptance Test Suite

Installed vitest + @vitest/coverage-v8. Added `npm test` and `npm run test:watch` scripts.

Wrote `src/lib/simulation.test.ts` with 27 anchor tests across five groups:

| Group | Tests | What it guards |
|-------|-------|----------------|
| `deriveSalaryGrowth()` | 7 | Output always 1–5%, specific anchors for Marketing (3.1%), Ops Research (4.8%), Data Science (5.0%), clamping at both ends |
| `salaryRangeForStage()` | 4 | BLS May 2024 exact percentile values for entry/mid/senior; monotonicity across all stages |
| Monte Carlo medians | 7 | Seeded (42) simulation medians within ±15% of analytical expected value; stage ordering (mid > entry); year-over-year monotonic growth |
| Fit score | 2 | Equal weights/scores → exact value; DEVLOG example (scores 8,4,6…9 × weights 10,2…9) → 6.8 |
| Delayed earnings | 5 | PhD stipend years flat at $24k; post-grad year in career range; med school 5yr total < $100k; delay=0 ≡ no delay (same seed); military delay years exact |
| Blended mode | 2 | P=1.0 blended within 3% of secured; P=0.0 blended ≈ baseline |

All 27 pass in 350ms.

### C2 — `delayYears` + `delayIncome` Delayed-Earnings Modeling

**The problem:** grad school, med school, PhD, military paths all have years before career salary begins. Previously the model had no way to represent this — a grad-school option just started at Year 1 salary, making it appear more competitive than it really is over a 5-year window.

**Model extension (`types.ts`, `simulation.ts`):**
- `delayYears?: number` — years before career salary draws begin (0 = immediate)
- `delayIncome?: number` — flat annual income during the delay (positive = stipend, 0 = no income, negative = net tuition outflow)
- Simulation loops (secured and blended) now use a lazy-draw pattern: delay years push `delayIncome` to the year array; on the first non-delay year the salary triangular draw happens; subsequent years grow normally
- RNG sequence is identical to the old code for `delayYears=0` — all 27 existing tests still pass without modification

**UI (`JobCard.tsx`):**
- "DELAYED START" row with badge showing "N yr delay" and Add/Remove toggle
- When enabled: 5 quick presets (PhD 4yr $24k stipend, Law school 3yr −$45k, Med school 4yr −$65k, MBA 2yr −$60k, Military 4yr $40k)
- Years slider (1–4), annual income input (accepts negative for tuition), explanatory copy that updates dynamically
- Quick summary bar shows delay info when active

**What the chart shows:** delay years appear as flat low/negative income at the start of the timeline, then a visible step-up when career salary kicks in. This is the correct honest visual — a PhD path that pays $24k/yr for 4 years before a $80k data science salary tells the full 5-year story.

### C3 — BLS OES May 2024 Full Dataset (360 → 802 occupations)

**Source:** BLS Occupational Employment and Wage Statistics flat files (May 2024, national estimates). Files provided locally — BLS website blocks automated downloads.

**Import script (`scripts/import-bls.mjs`):**
- Reads `oe.occupation` → 824 selectable detailed occupations (display_level ≥ 3, selectable = T)
- Streams `oe.data.0.Current` (317MB), filtering only national all-industry series (`OEUN0000000000000` prefix)
- Extracts datatypes: 01 (employment), 04 (annual mean), 11–15 (annual p10/p25/p50/p75/p90)
- Skips occupations with employment < 100 or missing median
- Maps 6-digit BLS codes to XX-XXXX SOC format
- Assigns categories from SOC 2-digit major group
- Sets `employmentGrowthPct` from BLS OOH 2022–32 group-level defaults (Computer/Math 13%, Healthcare Practitioners 9%, Healthcare Support 14%, etc.)
- Runs in ~1 second

**Result:** 802 occupations across all 22 SOC major groups. Data is May 2024 (one year more current than the previous May 2023 dataset). Wages are 4–15% higher across the board reflecting actual wage growth.

| Category | Old | New |
|----------|-----|-----|
| Production | 16 | 104 |
| Educational Instruction | 33 | 64 |
| Construction and Extraction | 10 | 59 |
| Office and Administrative | 20 | 54 |
| Healthcare Practitioners | 33 | 53 |
| Installation, Maintenance | 11 | 51 |
| Transportation | 21 | 50 |
| **Total** | **360** | **802** |

**Test impact:** 3 exact-match percentile tests updated to BLS 2024 values (Marketing Managers p25 $107,400→$111,210, etc.). All other tests pass unchanged because they use percentage-range assertions, not exact dollar values.

### What shipped in Sprint C

| # | Change | Files |
|---|--------|-------|
| 1 | vitest + 27 anchor tests | [simulation.test.ts](src/lib/simulation.test.ts), [vite.config.ts](vite.config.ts), [package.json](package.json) |
| 2 | `delayYears` / `delayIncome` in Job type | [types.ts](src/types.ts) |
| 3 | Delayed-earnings simulation loops | [simulation.ts](src/lib/simulation.ts) |
| 4 | Delayed Path UI with presets | [JobCard.tsx](src/components/JobCard.tsx) |
| 5 | BLS May 2024 full import (802 occupations) | [occupations.json](src/data/occupations.json) |
| 6 | BLS import script | [scripts/import-bls.mjs](scripts/import-bls.mjs) |

### Open for Sprint D

- **OOH employment growth per occupation** — the import uses group-level defaults (Computer/Math 13%, etc.). A follow-up pass could map specific OOH projections for the ~200 most commonly searched occupations to give more precise salary growth anchors.
- **AI interpretation panel** — Zane's Phase 3 pitch. The data is now credible enough (802 real BLS occupations, honest salary growth, delay-path modeling) to feed into a Claude API narrative overlay.
- **URL-based state sharing** — Web Share API or base64-encoded URL state for native mobile sharing.
- **Error boundaries** — graceful recovery UX for unexpected simulation failures.

---

## 18. Post-Sprint-C Patch — Search Synonyms

**Problem caught in live QA:** typing "professor" returned zero results. BLS titles never say "Professor" — higher-ed faculty are all "[Field] Teachers, Postsecondary." Same gap for "doctor" (BLS says Physician), "attorney" (Lawyer), "coder" (Programmer/Developer).

**Fix:** a small `SYNONYMS` map in [occupation-search.ts](src/lib/occupation-search.ts) expands each query word before substring matching. Exact-title and starts-with scoring unchanged. No new dependency. All 27 tests still pass.

| Vernacular | Expands to | Hits |
|---|---|---|
| professor / prof / faculty / lecturer | postsecondary | 40 |
| doctor / doc / md | physician | 3 |
| attorney / counsel | lawyer | 1 |
| coder / dev | programmer, developer | 4 |
| officer / policeman / policewoman | police | 4 |
| shrink | psychologist, psychiatrist | — |
| trucker, realtor, cpa, swe, etc. | (domain BLS terms) | — |

"Cop" was deliberately left out — it false-matches "helicopter" and "copy markers." Shipped as commit `e1441d2`.
