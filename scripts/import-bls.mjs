/**
 * Sprint C — Full BLS OES May 2024 import.
 * Reads national, all-industry data from the BLS flat files and rebuilds
 * src/data/occupations.json with all 800+ selectable detailed occupations.
 *
 * Run: node scripts/import-bls.mjs
 */
import { createReadStream, writeFileSync } from 'fs';
import { createInterface } from 'readline';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dir = dirname(fileURLToPath(import.meta.url));
const blsDir = join(__dir, '../Occupational Employment and Wage Statistics');
const outPath = join(__dir, '../src/data/occupations.json');

// ── Category map (SOC 2-digit prefix → human label) ───────────────────────
const CATEGORY = {
  '11': 'Management',
  '13': 'Business and Financial Operations',
  '15': 'Computer and Mathematical',
  '17': 'Architecture and Engineering',
  '19': 'Life, Physical, and Social Science',
  '21': 'Community and Social Service',
  '23': 'Legal',
  '25': 'Educational Instruction and Library',
  '27': 'Arts, Design, Entertainment, Sports, and Media',
  '29': 'Healthcare Practitioners and Technical',
  '31': 'Healthcare Support',
  '33': 'Protective Service',
  '35': 'Food Preparation and Serving Related',
  '37': 'Building and Grounds Cleaning and Maintenance',
  '39': 'Personal Care and Service',
  '41': 'Sales and Related',
  '43': 'Office and Administrative Support',
  '45': 'Farming, Fishing, and Forestry',
  '47': 'Construction and Extraction',
  '49': 'Installation, Maintenance, and Repair',
  '51': 'Production',
  '53': 'Transportation and Material Moving',
};

// Default 10-year employment growth % by SOC major group (BLS OOH 2022-32)
const DEFAULT_GROWTH = {
  '11': 3, '13': 7, '15': 13, '17': 4, '19': 6,
  '21': 8, '23': 8, '25': 3, '27': 3, '29': 9,
  '31': 14, '33': 3, '35': 6, '37': 5, '39': 8,
  '41': 3, '43': -1, '45': -2, '47': 4, '49': 5,
  '51': -1, '53': 4,
};

// Convert 6-digit BLS code to XX-XXXX SOC format
function toSoc(code6) {
  return code6.slice(0, 2) + '-' + code6.slice(2);
}

// ── Step 1: load detailed selectable occupations ──────────────────────────
console.log('Loading occupations...');
const occs = new Map(); // code6 → { code6, title }
await readLines(join(blsDir, 'oe.occupation'), line => {
  const [code, name, , level, sel] = line.split('\t');
  if (parseInt(level) >= 3 && sel === 'T' && code !== 'occupation_code') {
    occs.set(code, name.trim());
  }
});
console.log(`  ${occs.size} detailed occupations`);

// ── Step 2: build set of series IDs we care about ─────────────────────────
// National (OEUN), all-industry (000000), datatypes 01,04,11,12,13,14,15
const WANT_TYPES = new Set(['01','04','11','12','13','14','15']);
const PREFIX = 'OEUN0000000000000'; // 17 chars: survey(4) + area(7) + industry(6)

const wantedSeries = new Set();
for (const code6 of occs.keys()) {
  for (const dt of WANT_TYPES) {
    wantedSeries.add(PREFIX + code6 + dt.padStart(2,'0'));
  }
}

// ── Step 3: stream data file, collect values ───────────────────────────────
console.log('Streaming data file (this takes ~30s for 317MB)...');
// values[occCode][datatype] = numeric value
const values = new Map();

let linesRead = 0;
await readLines(join(blsDir, 'oe.data.0.Current'), line => {
  linesRead++;
  if (linesRead === 1) return; // header
  // Format: series_id<TAB>year<TAB>period<TAB>value<TAB>footnote_codes
  const tabIdx = line.indexOf('\t');
  const seriesId = line.slice(0, tabIdx).trim();
  if (!wantedSeries.has(seriesId)) return;

  const parts = line.split('\t');
  const rawValue = parts[3]?.trim();
  if (!rawValue || rawValue === '-' || rawValue === '#N/A') return;
  const numVal = parseFloat(rawValue);
  if (isNaN(numVal)) return;

  // Extract occupation code (chars 17-22 of series_id, 0-indexed)
  const occCode = seriesId.slice(17, 23);
  const dtype = seriesId.slice(23).replace(/^0/, ''); // strip leading zero

  if (!values.has(occCode)) values.set(occCode, {});
  values.get(occCode)[dtype] = numVal;
});
console.log(`  Collected data for ${values.size} occupations`);

// ── Step 4: build occupation objects ─────────────────────────────────────
const built = [];
for (const [code6, title] of occs.entries()) {
  const v = values.get(code6);
  if (!v) continue;

  // Need at least employment (01) and median wage (13)
  const employment = v['1'];
  const median = v['13'];
  if (!employment || !median || employment < 100) continue;

  const majorGroup = code6.slice(0, 2);
  const soc = toSoc(code6);

  built.push({
    soc,
    title,
    employment: Math.round(employment),
    p10:  Math.round(v['11'] ?? median * 0.55),
    p25:  Math.round(v['12'] ?? median * 0.75),
    p50:  Math.round(median),
    p75:  Math.round(v['14'] ?? median * 1.30),
    p90:  Math.round(v['15'] ?? median * 1.65),
    mean: Math.round(v['4']  ?? median * 1.10),
    employmentGrowthPct: DEFAULT_GROWTH[majorGroup] ?? 3,
    category: CATEGORY[majorGroup] ?? 'Other',
  });
}

console.log(`  Built ${built.length} occupation records`);

// ── Step 5: sort and write ────────────────────────────────────────────────
built.sort((a, b) => a.title.localeCompare(b.title));
writeFileSync(outPath, JSON.stringify(built, null, 2));
console.log(`\nWrote ${built.length} occupations to src/data/occupations.json`);

// Summary by category
const cats = {};
built.forEach(o => { cats[o.category] = (cats[o.category] || 0) + 1; });
Object.entries(cats).sort((a,b)=>b[1]-a[1]).forEach(([k,v]) => console.log(`  ${v.toString().padStart(3)}  ${k}`));

// ── Util: readline stream ─────────────────────────────────────────────────
function readLines(file, onLine) {
  return new Promise((resolve, reject) => {
    const rl = createInterface({
      input: createReadStream(file, { encoding: 'utf8' }),
      crlfDelay: Infinity,
    });
    rl.on('line', onLine);
    rl.on('close', resolve);
    rl.on('error', reject);
  });
}
