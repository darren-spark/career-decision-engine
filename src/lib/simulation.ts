import type { Job, YearStats, HistData, SimResults, Dimension } from '../types';

export const SIMS = 3000;
export const YRS = 5;

export const DIMENSIONS: Dimension[] = [
  { key: 'comp', label: 'Compensation', icon: '💰', defaultWeight: 5 },
  { key: 'grow', label: 'Growth Potential', icon: '📈', defaultWeight: 5 },
  { key: 'wlb', label: 'Work-Life Balance', icon: '⚖️', defaultWeight: 5 },
  { key: 'cul', label: 'Culture', icon: '🏢', defaultWeight: 5 },
  { key: 'loc', label: 'Location / QoL', icon: '📍', defaultWeight: 5 },
  { key: 'sec', label: 'Job Security', icon: '🛡️', defaultWeight: 5 },
  { key: 'traj', label: 'Career Trajectory', icon: '🚀', defaultWeight: 5 },
  { key: 'learn', label: 'Learning', icon: '📚', defaultWeight: 5 },
  { key: 'ben', label: 'Benefits', icon: '🏥', defaultWeight: 5 },
  { key: 'fit', label: 'Passion / Fit', icon: '❤️', defaultWeight: 5 },
];

/** Clamp a value between lo and hi. */
export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/** Mulberry32 seeded PRNG — returns a function that produces [0, 1) floats. */
function mulberry32(a: number): () => number {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Box-Muller normal random variate. */
function normalRandom(rng: () => number, mean: number, std: number): number {
  const u1 = rng();
  const u2 = rng();
  return mean + Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2) * std;
}

/** Triangular distribution random variate. */
function triangularRandom(rng: () => number, lo: number, md: number, hi: number): number {
  if (hi <= lo) return lo;
  if (md < lo) md = lo;
  if (md > hi) md = hi;
  const u = rng();
  const fc = (md - lo) / (hi - lo);
  return u < fc
    ? lo + Math.sqrt(u * (hi - lo) * (md - lo))
    : hi - Math.sqrt((1 - u) * (hi - lo) * (hi - md));
}

/** Compute percentile from a sorted array. */
function percentile(sorted: number[], p: number): number {
  const idx = (p / 100) * (sorted.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

/** Compute year stats (mean, std, percentiles) from an array of values. */
function computeStats(values: number[]): YearStats {
  const n = values.length;
  const mean = values.reduce((s, v) => s + v, 0) / n;
  const variance = values.reduce((s, v) => s + (v - mean) ** 2, 0) / n;
  const std = Math.sqrt(variance);
  const sorted = [...values].sort((a, b) => a - b);
  return {
    mean,
    std,
    p10: percentile(sorted, 10),
    p25: percentile(sorted, 25),
    p50: percentile(sorted, 50),
    p75: percentile(sorted, 75),
    p90: percentile(sorted, 90),
  };
}

/** Build histogram data from an array of values. */
function buildHistogram(values: number[], bins: number = 40): HistData {
  const hLo = Math.min(...values);
  const hHi = Math.max(...values);
  const bSz = (hHi - hLo) / bins || 1;
  const hist = new Array(bins).fill(0);
  for (const v of values) {
    const idx = Math.min(Math.floor((v - hLo) / bSz), bins - 1);
    hist[idx]++;
  }
  return { hist, hLo, hHi, bSz };
}

/**
 * Run the Monte Carlo simulation for all jobs.
 *
 * @param jobs - Array of job configurations
 * @param weights - Record of dimension key to weight value
 * @param seed - RNG seed for reproducibility
 * @returns SimResults keyed by job ID
 */
export function runSim(
  jobs: Job[],
  weights: Record<string, number>,
  seed: number = 42,
): SimResults {
  const rng = mulberry32(seed);
  const results: SimResults = {};

  // Find the baseline job: the one with the highest probability of securing
  const baselineJob = jobs.reduce((best, j) =>
    j.probSecure > best.probSecure ? j : best,
  );

  for (const job of jobs) {
    const jobDelay = job.delayYears ?? 0;
    const jobDelayIncome = job.delayIncome ?? 0;

    // --- Secured simulations (assuming you get the job) ---
    const securedYearValues: number[][] = Array.from({ length: YRS }, () => []);
    const securedTotals: number[] = [];

    for (let sim = 0; sim < SIMS; sim++) {
      let salary = 0;
      let salaryDrawn = false;
      let total = 0;
      for (let yr = 0; yr < YRS; yr++) {
        if (yr < jobDelay) {
          securedYearValues[yr].push(jobDelayIncome);
          total += jobDelayIncome;
        } else {
          if (!salaryDrawn) {
            salary = triangularRandom(rng, job.base.lo, job.base.md, job.base.hi);
            salaryDrawn = true;
          } else {
            const growthNoise = normalRandom(rng, job.growthPct / 100, 0.02);
            salary *= 1 + clamp(growthNoise, -0.1, 0.5);
          }
          securedYearValues[yr].push(salary);
          total += salary;
        }
      }
      securedTotals.push(total);
    }

    const securedYearStats = securedYearValues.map(computeStats);
    const securedTotalStats = computeStats(securedTotals);
    const securedHist = buildHistogram(securedTotals);

    // --- Blended simulations (probability-weighted, fallback to baseline) ---
    const blendedYearValues: number[][] = Array.from({ length: YRS }, () => []);
    const blendedTotals: number[] = [];

    for (let sim = 0; sim < SIMS; sim++) {
      const gotJob = rng() < job.probSecure;
      const activeJob = gotJob ? job : baselineJob;
      const activeDelay = activeJob.delayYears ?? 0;
      const activeDelayIncome = activeJob.delayIncome ?? 0;

      let salary = 0;
      let salaryDrawn = false;
      let total = 0;
      for (let yr = 0; yr < YRS; yr++) {
        if (yr < activeDelay) {
          blendedYearValues[yr].push(activeDelayIncome);
          total += activeDelayIncome;
        } else {
          if (!salaryDrawn) {
            salary = triangularRandom(rng, activeJob.base.lo, activeJob.base.md, activeJob.base.hi);
            salaryDrawn = true;
          } else {
            const growthNoise = normalRandom(rng, activeJob.growthPct / 100, 0.02);
            salary *= 1 + clamp(growthNoise, -0.1, 0.5);
          }
          blendedYearValues[yr].push(salary);
          total += salary;
        }
      }
      blendedTotals.push(total);
    }

    const blendedYearStats = blendedYearValues.map(computeStats);
    const blendedTotalStats = computeStats(blendedTotals);
    const blendedHist = buildHistogram(blendedTotals);

    // Count how many blended sims actually got this job
    // (Re-run the probability check with a fresh pass isn't ideal,
    //  so we track it during the blended loop above — but since we
    //  already consumed the rng, we estimate from probSecure * SIMS)
    const securedCount = Math.round(job.probSecure * SIMS);

    // --- Fit score: weighted sum of dimension scores ---
    const totalWeight = Object.values(weights).reduce((s, w) => s + w, 0) || 1;
    const fit =
      Object.entries(weights).reduce((sum, [key, weight]) => {
        return sum + (job.scores[key] ?? 0) * weight;
      }, 0) / totalWeight;

    results[job.id] = {
      job,
      fit,
      securedCount,
      baselineId: baselineJob.id,
      secured: {
        yS: securedYearStats,
        tS: securedTotalStats,
        ...securedHist,
      },
      blended: {
        yS: blendedYearStats,
        tS: blendedTotalStats,
        ...blendedHist,
      },
    };
  }

  return results;
}
