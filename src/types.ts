export interface Occupation {
  soc: string;
  title: string;
  employment: number;
  p10: number;
  p25: number;
  p50: number;
  p75: number;
  p90: number;
  mean: number;
  /**
   * BLS OOH projected change in total employment over 10 years, as a percent.
   * This is the number of jobs that will exist in a decade — NOT how fast
   * an individual's salary grows year-over-year. We derive a realistic annual
   * salary growth from this via `deriveSalaryGrowth()` in utils.
   */
  employmentGrowthPct: number;
  category: string;
}

export interface Dimension {
  key: string;
  label: string;
  icon: string;
  defaultWeight: number;
}

export interface SalaryRange {
  lo: number;
  md: number;
  hi: number;
}

/**
 * Career stage anchors the triangular salary distribution to a different slice
 * of BLS percentiles. Entry = p10/p25/p50 (new grad), Mid = p25/p50/p75
 * (experienced), Senior = p50/p75/p90 (late-career transfer). Custom jobs
 * (no BLS occupation) ignore this — the user sets the salary directly.
 */
export type CareerStage = 'entry' | 'mid' | 'senior';

export interface Job {
  id: string;
  name: string;
  color: string;
  occupation?: Occupation;
  stage?: CareerStage;
  base: SalaryRange;
  /** Annual salary growth percentage applied year-over-year in the simulation. */
  growthPct: number;
  probSecure: number;
  /**
   * Multiplier applied to base salary when the user views Total Compensation.
   * Captures the cash-equivalent value of benefits (retirement match, pension
   * accrual, healthcare, etc.). 1.0 = no benefits loading. Typical ranges:
   * Government ~1.3–1.4, Corporate ~1.2, Freelance/1099 ~0.85.
   */
  benefitsMultiplier?: number;
  /**
   * Years before the career salary begins. During this window the simulation
   * uses `delayIncome` as flat annual earnings (e.g. a PhD stipend or net
   * tuition cost). 0 = immediate start (default).
   */
  delayYears?: number;
  /**
   * Annual income during the delay period. Positive = stipend/fellowship.
   * Zero = self-funded with no income. Negative = net tuition outflow.
   */
  delayIncome?: number;
  scores: Record<string, number>;
}

export interface YearStats {
  mean: number;
  std: number;
  p10: number;
  p25: number;
  p50: number;
  p75: number;
  p90: number;
}

export interface HistData {
  hist: number[];
  hLo: number;
  hHi: number;
  bSz: number;
}

export interface ViewData extends HistData {
  yS: YearStats[];
  tS: YearStats;
}

export interface SimResult {
  job: Job;
  fit: number;
  securedCount: number;
  baselineId: string;
  secured: ViewData;
  blended: ViewData;
}

export type SimResults = Record<string, SimResult>;

export type SimMode = 'secured' | 'blended';

/**
 * Whether displayed salary figures show base cash only, or base × benefits
 * multiplier (total compensation). The simulation always runs on base — we
 * scale in the view layer so this toggle is free to flip.
 */
export type CompView = 'base' | 'total';

export type TabId = 'search' | 'jobs' | 'weights' | 'overview' | 'monte' | 'matrix';

export interface AppState {
  jobs: Job[];
  weights: Record<string, number>;
  seed: number;
}
