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
  growthPct: number; // projected annual growth rate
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

export interface Job {
  id: string;
  name: string;
  color: string;
  occupation?: Occupation;
  base: SalaryRange;
  growthPct: number;
  probSecure: number;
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

export type TabId = 'search' | 'jobs' | 'weights' | 'overview' | 'monte' | 'matrix';

export interface AppState {
  jobs: Job[];
  weights: Record<string, number>;
  seed: number;
}
