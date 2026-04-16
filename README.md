# Career Monte Carlo Simulator

A decision engine for college students weighing career paths. Pick any occupation from 360 real Bureau of Labor Statistics entries, compare up to 5 careers side-by-side, and run 3,000 Monte Carlo simulations × 5 years to see the full range of possible outcomes — not just a single fake-precise salary number.

**Live:** https://career-decision-engine.netlify.app/

*Original v1 (kept as-is):* https://sunny-faun-a7224a.netlify.app/

Built by Darren Smith (Texas State University) with the Claude dev team.

---

## What it does

- **Search any career** — Real BLS wage data autofills salary percentiles (10th, 50th, 90th) from the latest Occupational Employment & Wage Statistics survey
- **Weight your priorities** — Rate 10 dimensions (compensation, work-life balance, learning, security, etc.) on how much they matter to YOU
- **See the full distribution** — Monte Carlo simulation shows the 10th to 90th percentile of outcomes across 5 years, not just a median guess
- **Compare two ways:**
  - *If I Get It* — pure salary distribution assuming you land the offer
  - *Expected Value* — probability-weighted, accounts for the odds of not landing the role

The core pedagogical idea: **career decisions aren't single-point guesses — each option is a distribution of possible outcomes with uncertainty baked in.**

## Tech stack

- Vite 6 + React 18 + TypeScript
- Tailwind CSS 4 for styling
- Recharts for interactive visualizations
- Static JSON dataset (360 BLS occupations across all 22 major SOC groups)
- localStorage for auto-save
- Deploys as a static site to Netlify (zero backend)

## Local development

```bash
npm install
npm run dev         # http://localhost:5173
npm run build       # outputs to dist/
npm run preview     # preview production build
```

## Deploying to Netlify

The repo includes `netlify.toml` configured for:
- Build command: `npm run build`
- Publish directory: `dist`

Connect the repo in Netlify and it'll auto-deploy on every push to main.

## Project structure

```
src/
├── App.tsx                    # Main app with step flow
├── types.ts                   # TypeScript interfaces
├── components/                # React components
│   ├── OccupationSearch.tsx   # BLS autocomplete
│   ├── SearchTab.tsx          # Landing search + presets
│   ├── JobCard.tsx            # Job editor
│   ├── WeightSliders.tsx      # Priority sliders
│   ├── RankedResults.tsx      # Ranked overview
│   ├── SimulationChart.tsx    # Recharts visualizations
│   ├── FitMatrix.tsx          # Weighted fit breakdown
│   └── ModeToggle.tsx         # Secured vs Expected Value
├── lib/
│   ├── simulation.ts          # Monte Carlo engine
│   ├── occupation-search.ts   # Fuzzy search
│   ├── storage.ts             # localStorage save/load
│   └── utils.ts               # Formatting helpers
└── data/
    └── occupations.json       # BLS OES dataset
```

## Data source

All wage data from the [Bureau of Labor Statistics Occupational Employment & Wage Statistics](https://www.bls.gov/oes/) (May 2023 estimates). Growth projections from the [BLS Occupational Outlook Handbook](https://www.bls.gov/ooh/).

## Development log

See [`DEVLOG.md`](./DEVLOG.md) for the full story — from the original iPhone conversation through dev team review, architecture decisions, and the complete Phase 1 build.

## License

MIT
