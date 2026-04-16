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

/** Generate a unique ID like "j_1713000000000". */
export function generateId(): string {
  return 'j_' + Date.now();
}

/** Palette of distinct job colors. */
export const JOB_COLORS: string[] = [
  '#4f46e5',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#06b6d4',
  '#8b5cf6',
  '#ef4444',
  '#14b8a6',
];

/** Get the next unused color from the palette, cycling if all are used. */
export function getNextColor(usedColors: string[]): string {
  const available = JOB_COLORS.find((c) => !usedColors.includes(c));
  return available ?? JOB_COLORS[usedColors.length % JOB_COLORS.length];
}
