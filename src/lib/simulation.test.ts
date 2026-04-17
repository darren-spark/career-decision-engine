/**
 * Jordan's numeric acceptance test suite — Sprint C
 *
 * Anchor tests that must hold across model changes. If one breaks, the
 * simulation is producing implausible outputs and needs investigation before
 * shipping. Tolerances are ±15% on Monte Carlo medians (seeded RNG, 3 000 sims).
 */
import { describe, it, expect } from 'vitest';
import { deriveSalaryGrowth, salaryRangeForStage } from './utils';
import { runSim, DIMENSIONS } from './simulation';
import type { Job } from '../types';
import occupations from '../data/occupations.json';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function findOcc(titleFragment: string) {
  const occ = (occupations as ReturnType<typeof Array.prototype.find>[]).find(
    (o: { title: string }) => o.title.includes(titleFragment),
  );
  if (!occ) throw new Error(`Occupation not found: ${titleFragment}`);
  return occ as (typeof occupations)[number];
}

function neutralScores(): Record<string, number> {
  return Object.fromEntries(DIMENSIONS.map((d) => [d.key, 5]));
}

function makeJob(overrides: Partial<Job> & Pick<Job, 'id' | 'name' | 'base' | 'growthPct'>): Job {
  return {
    color: '#4f46e5',
    probSecure: 1.0,
    scores: neutralScores(),
    ...overrides,
  };
}

function equalWeights(): Record<string, number> {
  return Object.fromEntries(DIMENSIONS.map((d) => [d.key, 5]));
}

// ---------------------------------------------------------------------------
// Group 1 — deriveSalaryGrowth()
// ---------------------------------------------------------------------------

describe('deriveSalaryGrowth()', () => {
  it('Marketing Managers (6% employment growth) → 3.1% annual salary growth', () => {
    expect(deriveSalaryGrowth(6)).toBe(3.1);
  });

  it('Operations Research Analysts (23%) → 4.8%', () => {
    expect(deriveSalaryGrowth(23)).toBe(4.8);
  });

  it('Data Scientists (35%) → 5.0% (demand bonus capped at +2.5)', () => {
    expect(deriveSalaryGrowth(35)).toBe(5.0);
  });

  it('Elementary Teachers (1%) → 2.6%', () => {
    expect(deriveSalaryGrowth(1)).toBe(2.6);
  });

  it('Chief Executives (3%) → 2.8%', () => {
    expect(deriveSalaryGrowth(3)).toBe(2.8);
  });

  it('Negative employment growth (-20%) → 1.0% (demand penalty capped at -1.5)', () => {
    expect(deriveSalaryGrowth(-20)).toBe(1.0);
  });

  it('Output is always in the 1%–5% band for any input', () => {
    for (const pct of [-50, -20, -5, 0, 1, 5, 10, 23, 35, 100]) {
      const result = deriveSalaryGrowth(pct);
      expect(result).toBeGreaterThanOrEqual(1.0);
      expect(result).toBeLessThanOrEqual(5.0);
    }
  });
});

// ---------------------------------------------------------------------------
// Group 2 — salaryRangeForStage()
// ---------------------------------------------------------------------------

describe('salaryRangeForStage()', () => {
  it('Marketing Managers Entry → p10/p25/p50 (BLS May 2024)', () => {
    const occ = findOcc('Marketing Managers');
    const range = salaryRangeForStage(occ, 'entry');
    expect(range).toEqual({ lo: occ.p10, md: occ.p25, hi: occ.p50 });
    // Spot-check May 2024 BLS national values
    expect(range.lo).toBe(81900);
    expect(range.md).toBe(111210);
    expect(range.hi).toBe(161030);
  });

  it('Accountants Mid → p25/p50/p75 (BLS May 2024)', () => {
    const occ = findOcc('Accountants');
    const range = salaryRangeForStage(occ, 'mid');
    expect(range).toEqual({ lo: occ.p25, md: occ.p50, hi: occ.p75 });
    expect(range.lo).toBe(64660);
    expect(range.md).toBe(81680);
    expect(range.hi).toBe(106450);
  });

  it('Software Developers Senior → p50/p75/p90 (BLS May 2024)', () => {
    const occ = findOcc('Software Developers');
    const range = salaryRangeForStage(occ, 'senior');
    expect(range).toEqual({ lo: occ.p50, md: occ.p75, hi: occ.p90 });
    expect(range.lo).toBe(133080);
    expect(range.md).toBe(169000);
    expect(range.hi).toBe(211450);
  });

  it('lo <= md <= hi for all stages and occupations (monotonicity check)', () => {
    const sample = ['Marketing Managers', 'Accountants', 'Software Developers', 'Registered Nurses'];
    for (const title of sample) {
      const occ = findOcc(title);
      for (const stage of ['entry', 'mid', 'senior'] as const) {
        const r = salaryRangeForStage(occ, stage);
        expect(r.lo).toBeLessThanOrEqual(r.md);
        expect(r.md).toBeLessThanOrEqual(r.hi);
      }
    }
  });
});

// ---------------------------------------------------------------------------
// Group 3 — Monte Carlo median anchors (seed = 42, ±15% tolerance)
// ---------------------------------------------------------------------------

describe('Monte Carlo median anchors (seed=42, secured mode)', () => {
  it('Ops Research Entry: Y1 median $57k–$78k, Y3 median $63k–$86k', () => {
    const occ = findOcc('Operations Research');
    const job = makeJob({
      id: 'ops',
      name: 'Ops Research Entry',
      base: salaryRangeForStage(occ, 'entry'),
      growthPct: deriveSalaryGrowth(occ.employmentGrowthPct),
    });
    const results = runSim([job], equalWeights(), 42);
    const { yS } = results['ops'].secured;
    expect(yS[0].p50).toBeGreaterThan(57_000);
    expect(yS[0].p50).toBeLessThan(78_000);
    expect(yS[2].p50).toBeGreaterThan(63_000);
    expect(yS[2].p50).toBeLessThan(86_000);
  });

  it('Ops Research Entry: Y3 median near $74k (DEVLOG verification)', () => {
    // DEVLOG §13: "Ops Research Analyst Y3 median: $74k (Entry base $67k × 1.048² ≈ $74k)"
    const occ = findOcc('Operations Research');
    const job = makeJob({
      id: 'ops2',
      name: 'Ops Research Entry',
      base: salaryRangeForStage(occ, 'entry'),
      growthPct: deriveSalaryGrowth(occ.employmentGrowthPct),
    });
    const results = runSim([job], equalWeights(), 42);
    const y3median = results['ops2'].secured.yS[2].p50;
    // Triangular median ~$67k, after 2 yr at 4.8%: ~$74k
    expect(y3median).toBeGreaterThan(68_000);
    expect(y3median).toBeLessThan(82_000);
  });

  it('Marketing Managers Entry: Y1 median $95k–$122k (triangular mode ~$108k)', () => {
    const occ = findOcc('Marketing Managers');
    const job = makeJob({
      id: 'mktg',
      name: 'Marketing Manager Entry',
      base: salaryRangeForStage(occ, 'entry'),
      growthPct: deriveSalaryGrowth(occ.employmentGrowthPct),
    });
    const results = runSim([job], equalWeights(), 42);
    const y1median = results['mktg'].secured.yS[0].p50;
    expect(y1median).toBeGreaterThan(95_000);
    expect(y1median).toBeLessThan(122_000);
  });

  it('Marketing Managers Mid: Y1 median higher than Entry Y1 (stage ordering)', () => {
    const occ = findOcc('Marketing Managers');
    const entry = makeJob({
      id: 'mktg_e',
      name: 'Marketing Managers Entry',
      base: salaryRangeForStage(occ, 'entry'),
      growthPct: deriveSalaryGrowth(occ.employmentGrowthPct),
    });
    const mid = makeJob({
      id: 'mktg_m',
      name: 'Marketing Managers Mid',
      base: salaryRangeForStage(occ, 'mid'),
      growthPct: deriveSalaryGrowth(occ.employmentGrowthPct),
    });
    const results = runSim([entry, mid], equalWeights(), 42);
    const entryY1 = results['mktg_e'].secured.yS[0].p50;
    const midY1 = results['mktg_m'].secured.yS[0].p50;
    expect(midY1).toBeGreaterThan(entryY1);
  });

  it('Data Scientists Entry: Y5 median $84k–$115k (5.0%/yr growth from ~$82k base)', () => {
    const occ = findOcc('Data Scientists');
    const job = makeJob({
      id: 'ds',
      name: 'Data Scientists Entry',
      base: salaryRangeForStage(occ, 'entry'),
      growthPct: deriveSalaryGrowth(occ.employmentGrowthPct),
    });
    const results = runSim([job], equalWeights(), 42);
    const y5median = results['ds'].secured.yS[4].p50;
    expect(y5median).toBeGreaterThan(84_000);
    expect(y5median).toBeLessThan(115_000);
  });

  it('Accountants Entry: Y1 median $51k–$70k (mode ~$61k)', () => {
    const occ = findOcc('Accountants');
    const job = makeJob({
      id: 'acct',
      name: 'Accountants Entry',
      base: salaryRangeForStage(occ, 'entry'),
      growthPct: deriveSalaryGrowth(occ.employmentGrowthPct),
    });
    const results = runSim([job], equalWeights(), 42);
    const y1median = results['acct'].secured.yS[0].p50;
    expect(y1median).toBeGreaterThan(51_000);
    expect(y1median).toBeLessThan(70_000);
  });

  it('Salary grows monotonically: Y5 p50 > Y1 p50 for positive growth rates', () => {
    const occ = findOcc('Software Developers');
    const job = makeJob({
      id: 'swe',
      name: 'Software Dev Entry',
      base: salaryRangeForStage(occ, 'entry'),
      growthPct: deriveSalaryGrowth(occ.employmentGrowthPct),
    });
    const results = runSim([job], equalWeights(), 42);
    const { yS } = results['swe'].secured;
    for (let yr = 1; yr < yS.length; yr++) {
      expect(yS[yr].p50).toBeGreaterThan(yS[yr - 1].p50);
    }
  });
});

// ---------------------------------------------------------------------------
// Group 4 — Fit score calculation
// ---------------------------------------------------------------------------

describe('Fit score calculation', () => {
  it('All equal weights + all equal scores → fit = that score', () => {
    const occ = findOcc('Accountants');
    const job = makeJob({
      id: 'fit_eq',
      name: 'Test',
      base: salaryRangeForStage(occ, 'entry'),
      growthPct: 3,
      scores: Object.fromEntries(DIMENSIONS.map((d) => [d.key, 7])),
    });
    const weights = equalWeights();
    const results = runSim([job], weights, 42);
    expect(results['fit_eq'].fit).toBeCloseTo(7.0, 5);
  });

  it('DEVLOG example: scores (8,4,6,6,5,7,7,8,4,9) × weights (10,2,8,5,5,5,5,5,5,9) → ~6.8', () => {
    // From DEVLOG §13 verification: "fit = 6.8"
    const scoreVals = [8, 4, 6, 6, 5, 7, 7, 8, 4, 9];
    const weightVals = [10, 2, 8, 5, 5, 5, 5, 5, 5, 9];
    const keys = DIMENSIONS.map((d) => d.key);

    const occ = findOcc('Accountants');
    const job = makeJob({
      id: 'fit_diff',
      name: 'Test',
      base: salaryRangeForStage(occ, 'entry'),
      growthPct: 3,
      scores: Object.fromEntries(keys.map((k, i) => [k, scoreVals[i]])),
    });
    const weights = Object.fromEntries(keys.map((k, i) => [k, weightVals[i]]));
    const results = runSim([job], weights, 42);
    expect(results['fit_diff'].fit).toBeCloseTo(6.81, 1);
  });
});

// ---------------------------------------------------------------------------
// Group 5 — Delayed-earnings paths (grad school, med school, PhD, military)
// ---------------------------------------------------------------------------

describe('Delayed-earnings paths', () => {
  it('PhD path (4yr stipend $24k): Y1–Y4 median = $24k flat', () => {
    const occ = findOcc('Data Scientists');
    const job = makeJob({
      id: 'phd',
      name: 'PhD → Data Science',
      base: salaryRangeForStage(occ, 'entry'),
      growthPct: deriveSalaryGrowth(occ.employmentGrowthPct),
      delayYears: 4,
      delayIncome: 24000,
    });
    const results = runSim([job], equalWeights(), 42);
    const { yS } = results['phd'].secured;
    // All delay years are flat at the stipend amount (no RNG draw), so p50 = exact value
    for (let yr = 0; yr < 4; yr++) {
      expect(yS[yr].p50).toBe(24000);
    }
  });

  it('PhD path (4yr stipend $24k): Y5 median is post-grad Data Science salary > stipend', () => {
    const occ = findOcc('Data Scientists');
    const job = makeJob({
      id: 'phd2',
      name: 'PhD → Data Science',
      base: salaryRangeForStage(occ, 'entry'),
      growthPct: deriveSalaryGrowth(occ.employmentGrowthPct),
      delayYears: 4,
      delayIncome: 24000,
    });
    const results = runSim([job], equalWeights(), 42);
    const y5median = results['phd2'].secured.yS[4].p50;
    // Year 5 is the first real career year — should be ~$82k (entry Data Science median)
    expect(y5median).toBeGreaterThan(60_000);
    expect(y5median).toBeLessThan(120_000);
  });

  it('Med school path (4yr at -$65k): 5yr total p50 < $100k (4yr debt dominates 1yr salary)', () => {
    // Custom high-salary job to represent physician post-grad
    const job = makeJob({
      id: 'medschool',
      name: 'Med School → Physician',
      base: { lo: 200_000, md: 250_000, hi: 350_000 },
      growthPct: 3,
      delayYears: 4,
      delayIncome: -65_000,
    });
    const results = runSim([job], equalWeights(), 42);
    // 4 delay years × -$65k = -$260k; 1 career year ~$250k → total ≈ -$10k to +$90k
    const totalMedian = results['medschool'].secured.tS.p50;
    expect(totalMedian).toBeLessThan(100_000);
  });

  it('Delay 0 = immediate start: identical to no delay fields (same seed, separate calls)', () => {
    const occ = findOcc('Accountants');
    const base = salaryRangeForStage(occ, 'mid');
    const growthPct = deriveSalaryGrowth(occ.employmentGrowthPct);

    // Run each job in isolation with the same seed so RNG is identical
    const noDelay = makeJob({ id: 'nd', name: 'No Delay', base, growthPct });
    const zeroDelay = makeJob({ id: 'zd', name: 'Zero Delay', base, growthPct, delayYears: 0, delayIncome: 0 });

    const r1 = runSim([noDelay], equalWeights(), 42);
    const r2 = runSim([zeroDelay], equalWeights(), 42);

    for (let yr = 0; yr < 5; yr++) {
      expect(r1['nd'].secured.yS[yr].p50).toBe(r2['zd'].secured.yS[yr].p50);
    }
  });

  it('Military path (4yr at $40k): Y1–Y4 flat, Y5 career salary starts above military pay', () => {
    const occ = findOcc('Software Developers');
    const job = makeJob({
      id: 'mil',
      name: 'Military → SWE',
      base: salaryRangeForStage(occ, 'entry'),
      growthPct: deriveSalaryGrowth(occ.employmentGrowthPct),
      delayYears: 4,
      delayIncome: 40_000,
    });
    const results = runSim([job], equalWeights(), 42);
    const { yS } = results['mil'].secured;
    // Delay years: flat $40k
    for (let yr = 0; yr < 4; yr++) {
      expect(yS[yr].p50).toBe(40_000);
    }
    // Career year: SWE entry median ~$93–$127k — well above $40k
    expect(yS[4].p50).toBeGreaterThan(40_000);
  });
});

// ---------------------------------------------------------------------------
// Group 6 — Blended mode (Expected Value with P(land))
// ---------------------------------------------------------------------------

describe('Blended mode (Expected Value)', () => {
  it('P(land)=1.0 → blended ≈ secured (same seed yields same draws)', () => {
    const occ = findOcc('Software Developers');
    const job = makeJob({
      id: 'blend_certain',
      name: 'SWE Entry',
      base: salaryRangeForStage(occ, 'entry'),
      growthPct: deriveSalaryGrowth(occ.employmentGrowthPct),
      probSecure: 1.0,
    });
    const results = runSim([job], equalWeights(), 42);
    const r = results['blend_certain'];
    // Secured and blended draw from different RNG positions, so medians differ
    // slightly by sampling noise. P=1.0 means all blended sims land the job, so
    // the distributions should be very similar — within ~2% ($10k on a ~$530k total).
    const ratio = r.blended.tS.p50 / r.secured.tS.p50;
    expect(ratio).toBeGreaterThan(0.97);
    expect(ratio).toBeLessThan(1.03);
  });

  it('P(land)=0.0 → blended == baseline (fallback job)', () => {
    const baseline = findOcc('Accountants');
    const target = findOcc('Software Developers');

    const baseJob = makeJob({
      id: 'base_job',
      name: 'Accountants Entry',
      base: salaryRangeForStage(baseline, 'entry'),
      growthPct: deriveSalaryGrowth(baseline.employmentGrowthPct),
      probSecure: 1.0,
    });
    const targetJob = makeJob({
      id: 'target_job',
      name: 'SWE Entry',
      base: salaryRangeForStage(target, 'entry'),
      growthPct: deriveSalaryGrowth(target.employmentGrowthPct),
      probSecure: 0.0,
    });
    const results = runSim([baseJob, targetJob], equalWeights(), 42);
    // Target with P=0 should blended-total ≈ baseline secured-total
    const baseSecured = results['base_job'].secured.tS.p50;
    const targetBlended = results['target_job'].blended.tS.p50;
    // Should be close (baseline earnings since P(land)=0 always falls back)
    expect(targetBlended).toBeCloseTo(baseSecured, -4); // within ~$10k
  });
});
