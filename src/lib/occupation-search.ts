import type { Occupation } from '../types';
import occupations from '../data/occupations.json';

const allOccupations = occupations as Occupation[];

/**
 * Fuzzy search over BLS occupation data.
 * Ranks results: exact match > starts with > contains.
 * Ties are broken by employment count (more common jobs rank higher).
 */
export function searchOccupations(query: string, limit: number = 10): Occupation[] {
  if (!query.trim()) return [];

  const q = query.toLowerCase().trim();
  const words = q.split(/\s+/);

  const scored: { occ: Occupation; score: number }[] = [];

  for (const occ of allOccupations) {
    const title = occ.title.toLowerCase();

    let score = 0;

    // Exact match on full title
    if (title === q) {
      score = 100;
    }
    // Title starts with the query
    else if (title.startsWith(q)) {
      score = 80;
    }
    // All query words appear in the title
    else if (words.every((w) => title.includes(w))) {
      score = 60;
    }
    // Any query word appears in the title
    else if (words.some((w) => title.includes(w))) {
      score = 40;
    }
    // No match
    else {
      continue;
    }

    // Tiebreaker: boost by employment count (normalized to 0-10 range)
    const employmentBoost = Math.log10(Math.max(occ.employment ?? 1, 1));
    score += employmentBoost * 0.1;

    scored.push({ occ, score });
  }

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((s) => s.occ);
}

/** Look up an occupation by SOC code. */
export function getOccupation(soc: string): Occupation | undefined {
  return allOccupations.find((occ) => occ.soc === soc);
}

/** Return a sorted list of unique occupation categories. */
export function getCategories(): string[] {
  const categories = new Set<string>();
  for (const occ of allOccupations) {
    if (occ.category) {
      categories.add(occ.category);
    }
  }
  return [...categories].sort();
}
