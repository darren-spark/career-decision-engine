import type { Occupation } from '../types';
import { getOccupation } from './occupation-search';

/**
 * Curated pool of popular entry-level occupations for the "Try an example"
 * quick-add row. Each mount of SearchTab rotates 4 of these so repeat visitors
 * see fresh suggestions instead of the same four forever.
 *
 * All entries must exist in occupations.json. Kept diversified across sectors
 * so no single visit shows (e.g.) four tech jobs in a row.
 */
const POPULAR_SOC_CODES: string[] = [
  // Business & Finance
  '13-2011', // Accountants and Auditors
  '13-1111', // Management Analysts
  '13-1161', // Market Research Analysts and Marketing Specialists
  '13-1071', // Human Resources Specialists
  '13-1081', // Logisticians
  // Tech
  '15-1252', // Software Developers
  '15-1254', // Web Developers
  '15-1211', // Computer Systems Analysts
  '15-2051', // Data Scientists
  '15-2031', // Operations Research Analysts
  // Healthcare
  '29-1141', // Registered Nurses
  '29-1292', // Dental Hygienists
  // Education & Social
  '25-2021', // Elementary School Teachers
  '21-1021', // Child, Family, and School Social Workers
  // Media & Design
  '27-3031', // Public Relations Specialists
  '27-1024', // Graphic Designers
  // Engineering
  '17-2051', // Civil Engineers
  // Legal
  '23-2011', // Paralegals and Legal Assistants
];

/**
 * Return N random distinct occupations from the popular pool.
 * Excludes SOC codes already present in `excludeSocs` so we don't suggest a
 * job the user has already added.
 */
export function pickPopularExamples(
  count: number,
  excludeSocs: string[] = [],
): Occupation[] {
  const exclude = new Set(excludeSocs);
  const candidates = POPULAR_SOC_CODES
    .filter((soc) => !exclude.has(soc))
    .map(getOccupation)
    .filter((occ): occ is Occupation => Boolean(occ));

  // Fisher-Yates shuffle, take first `count`.
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  return candidates.slice(0, count);
}
