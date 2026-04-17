import type { Occupation } from '../types';
import occupations from '../data/occupations.json';

const allOccupations = occupations as Occupation[];

// Vernacular → BLS terminology. BLS titles are consistent but don't match how
// people actually talk about jobs. Each key is expanded to include its values
// when checking whether a word appears in a title.
const SYNONYMS: Record<string, string[]> = {
  professor: ['postsecondary'],
  professors: ['postsecondary'],
  prof: ['postsecondary'],
  faculty: ['postsecondary'],
  lecturer: ['postsecondary'],
  academic: ['postsecondary'],
  doctor: ['physician'],
  doc: ['physician'],
  md: ['physician'],
  attorney: ['lawyer'],
  attorneys: ['lawyer'],
  counsel: ['lawyer'],
  coder: ['programmer', 'developer'],
  coders: ['programmer', 'developer'],
  dev: ['developer'],
  swe: ['software'],
  policeman: ['police'],
  policewoman: ['police'],
  officer: ['police'],
  shrink: ['psychologist', 'psychiatrist'],
  therapist: ['therapist', 'counselor'],
  trucker: ['truck driver'],
  truckers: ['truck driver'],
  realtor: ['real estate'],
  cpa: ['accountant', 'auditor'],
  accountant: ['accountant', 'auditor'],
};

const expand = (word: string): string[] => [word, ...(SYNONYMS[word] ?? [])];

const titleHas = (title: string, word: string): boolean =>
  expand(word).some((term) => title.includes(term));

/**
 * Fuzzy search over BLS occupation data.
 * Ranks results: exact match > starts with > contains.
 * Word matches are expanded via SYNONYMS so vernacular queries ("professor",
 * "doctor", "attorney") hit the BLS titles ("Postsecondary Teachers",
 * "Physicians", "Lawyers"). Ties are broken by employment count.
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
    // All query words (or their synonyms) appear in the title
    else if (words.every((w) => titleHas(title, w))) {
      score = 60;
    }
    // Any query word (or its synonyms) appears in the title
    else if (words.some((w) => titleHas(title, w))) {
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
