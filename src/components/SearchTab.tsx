import type { Job, Occupation, TabId } from '../types';
import { DIMENSIONS } from '../lib/simulation';
import { getNextColor, generateId } from '../lib/utils';
import OccupationSearch from './OccupationSearch';

interface Props {
  jobs: Job[];
  onAddJob: (job: Job) => void;
  onNavigate: (tab: TabId) => void;
}

const PRESETS: { name: string; label: string; desc: string; icon: string; defaults: Partial<Job> }[] = [
  {
    name: 'Corporate Track', label: 'Corporate', desc: 'Stable salary, structured growth', icon: '🏢',
    defaults: { growthPct: 3, probSecure: 0.7, scores: { comp: 7, grow: 6, wlb: 5, cul: 5, loc: 6, sec: 8, traj: 6, learn: 5, ben: 8, fit: 5 } },
  },
  {
    name: 'Startup', label: 'Startup', desc: 'High risk, high upside', icon: '🚀',
    defaults: { growthPct: 8, probSecure: 0.3, scores: { comp: 6, grow: 9, wlb: 3, cul: 8, loc: 7, sec: 3, traj: 9, learn: 9, ben: 4, fit: 8 } },
  },
  {
    name: 'Government', label: 'Government', desc: 'Maximum security, strong benefits', icon: '🏛️',
    defaults: { growthPct: 2, probSecure: 0.6, scores: { comp: 4, grow: 4, wlb: 8, cul: 6, loc: 6, sec: 10, traj: 5, learn: 5, ben: 10, fit: 5 } },
  },
  {
    name: 'Freelance / Consulting', label: 'Freelance', desc: 'Variable income, maximum freedom', icon: '💼',
    defaults: { growthPct: 5, probSecure: 0.5, scores: { comp: 7, grow: 7, wlb: 7, cul: 8, loc: 9, sec: 3, traj: 7, learn: 8, ben: 2, fit: 9 } },
  },
  {
    name: 'Graduate School → Career', label: 'Grad School', desc: 'Delayed entry, higher ceiling', icon: '🎓',
    defaults: { growthPct: 6, probSecure: 0.5, scores: { comp: 5, grow: 9, wlb: 4, cul: 7, loc: 6, sec: 5, traj: 9, learn: 10, ben: 5, fit: 8 } },
  },
];

export default function SearchTab({ jobs, onAddJob, onNavigate }: Props) {
  const usedColors = jobs.map(j => j.color);
  const canAdd = jobs.length < 5;

  const handleOccupationSelect = (occ: Occupation) => {
    if (!canAdd) return;
    const job: Job = {
      id: generateId(),
      name: occ.title,
      color: getNextColor(usedColors),
      occupation: occ,
      base: { lo: occ.p10, md: occ.p50, hi: occ.p90 },
      growthPct: occ.growthPct,
      probSecure: 0.5,
      scores: Object.fromEntries(DIMENSIONS.map(d => [d.key, 5])),
    };
    onAddJob(job);
  };

  const handlePresetAdd = (preset: typeof PRESETS[number]) => {
    if (!canAdd) return;
    const job: Job = {
      id: generateId(),
      name: preset.name,
      color: getNextColor(usedColors),
      base: { lo: 50000, md: 65000, hi: 85000 },
      growthPct: preset.defaults.growthPct || 3,
      probSecure: preset.defaults.probSecure || 0.5,
      scores: preset.defaults.scores || Object.fromEntries(DIMENSIONS.map(d => [d.key, 5])),
    };
    onAddJob(job);
  };

  return (
    <div className="space-y-8">
      {/* Hero search */}
      <div className="text-center space-y-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
          What career are you exploring?
        </h2>
        <p className="text-slate-500 max-w-lg mx-auto">
          Search for any job title and we'll auto-fill real salary data from the Bureau of Labor Statistics. Add up to 5 careers to compare.
        </p>
        <OccupationSearch onSelect={handleOccupationSelect} />
        {!canAdd && (
          <p className="text-sm text-amber-600 font-medium">
            Maximum of 5 careers reached. Remove one to add another.
          </p>
        )}
      </div>

      {/* Added jobs preview */}
      {jobs.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest">
              Your careers ({jobs.length}/5)
            </h3>
            {jobs.length >= 2 && (
              <button
                onClick={() => onNavigate('overview')}
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                See rankings →
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {jobs.map(job => (
              <div
                key={job.id}
                className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border border-slate-200 shadow-sm"
              >
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: job.color }} />
                <span className="text-sm font-medium text-slate-700">{job.name}</span>
                {job.occupation && (
                  <span className="text-xs text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded">BLS</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Or try a preset */}
      <div>
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-3">
          Or start with a career archetype
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {PRESETS.map(preset => (
            <button
              key={preset.name}
              onClick={() => handlePresetAdd(preset)}
              disabled={!canAdd}
              className={`text-left p-4 bg-white rounded-xl border border-slate-200 shadow-sm transition-all ${
                canAdd ? 'hover:border-indigo-300 hover:shadow-md cursor-pointer' : 'opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">{preset.icon}</span>
                <span className="font-semibold text-slate-900">{preset.label}</span>
              </div>
              <p className="text-sm text-slate-500">{preset.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div className="bg-gradient-to-br from-indigo-50 to-white rounded-xl border border-indigo-100 p-6">
        <h3 className="font-bold text-indigo-900 mb-3">How Monte Carlo Simulation Works</h3>
        <div className="grid sm:grid-cols-3 gap-4 text-sm text-indigo-800">
          <div>
            <div className="text-2xl mb-1">🎲</div>
            <strong>Roll the dice 3,000 times</strong>
            <p className="text-indigo-600 mt-1">Each career has uncertainty — salaries vary, raises differ, you might not get the offer. We simulate 3,000 possible futures.</p>
          </div>
          <div>
            <div className="text-2xl mb-1">📊</div>
            <strong>See the full range</strong>
            <p className="text-indigo-600 mt-1">Instead of one salary guess, see the 10th to 90th percentile of outcomes across 5 years. Know your upside AND downside.</p>
          </div>
          <div>
            <div className="text-2xl mb-1">⚖️</div>
            <strong>Weighted by what matters to YOU</strong>
            <p className="text-indigo-600 mt-1">Money isn't everything. Rate each career on 10 dimensions and tell the model what you value most.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
