import type { CareerStage, Occupation, SalaryRange } from '../types';

/** Format a number as "$XX,XXX". */
export function fmt(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-US');
}

/** Format a number as "$XXk". */
export function fmtK(n: number): string {
  return '$' + Math.round(n / 1000) + 'k';
}

/** Format a number as "XX%". */
export function fmtPct(n: number): string {
  return Math.round(n * 100) + '%';
}

/** Generate a unique ID like "j_1713000000000_abc". */
export function generateId(): string {
  return 'j_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
}

/** Maximum number of careers a user can compare at once. */
export const MAX_JOBS = 10;

/** Palette of distinct job colors — one per MAX_JOBS slot. */
export const JOB_COLORS: string[] = [
  '#4f46e5', // indigo
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#8b5cf6', // violet
  '#ef4444', // red
  '#14b8a6', // teal
  '#84cc16', // lime
  '#f97316', // orange
];

/** Get the next unused color from the palette, cycling if all are used. */
export function getNextColor(usedColors: string[]): string {
  const available = JOB_COLORS.find((c) => !usedColors.includes(c));
  return available ?? JOB_COLORS[usedColors.length % JOB_COLORS.length];
}

export const CAREER_STAGES: { key: CareerStage; label: string; hint: string }[] = [
  { key: 'entry', label: 'Entry', hint: 'New grad · p10 → p50' },
  { key: 'mid', label: 'Mid', hint: 'Experienced · p25 → p75' },
  { key: 'senior', label: 'Senior', hint: 'Late career · p50 → p90' },
];

/**
 * Derive a plausible annual salary growth percentage from BLS 10-year
 * employment-growth projection. High-demand fields see more wage pressure,
 * but not dollar-for-dollar. Clamped to a realistic 1% – 5% band so we
 * never compound a 23% annual raise just because the field is hot.
 *
 * Examples:
 *   3% employment growth  → 2.8% annual salary growth
 *  23% employment growth  → 4.8% annual salary growth
 *  35% employment growth  → 5.0% (capped)
 *  -5% employment growth  → 2.0% annual salary growth
 */
export function deriveSalaryGrowth(employmentGrowth10yrPct: number): number {
  const demandBonus = Math.max(-1.5, Math.min(2.5, employmentGrowth10yrPct / 10));
  return Math.round((2.5 + demandBonus) * 10) / 10;
}

/**
 * Map a BLS occupation to a salary range anchored at the given career stage.
 * Triangular distribution uses (lo, md, hi) — we slide the window up the
 * percentile ladder as experience increases.
 */
export function salaryRangeForStage(occ: Occupation, stage: CareerStage): SalaryRange {
  switch (stage) {
    case 'entry':
      return { lo: occ.p10, md: occ.p25, hi: occ.p50 };
    case 'mid':
      return { lo: occ.p25, md: occ.p50, hi: occ.p75 };
    case 'senior':
      return { lo: occ.p50, md: occ.p75, hi: occ.p90 };
  }
}
