import { useMemo } from 'react';
import type { Job, Occupation, TabId } from '../types';
import { DIMENSIONS } from '../lib/simulation';
import { getNextColor, generateId, MAX_JOBS, fmtK, salaryRangeForStage, deriveSalaryGrowth } from '../lib/utils';
import { pickPopularExamples } from '../lib/popular-jobs';
import OccupationSearch from './OccupationSearch';

interface Props {
  jobs: Job[];
  onAddJob: (job: Job) => void;
  onRemoveJob: (id: string) => void;
  onNavigate: (tab: TabId) => void;
}

function buildJobFromOccupation(occ: Occupation, usedColors: string[]): Job {
  // Default to Entry stage — the honest anchor for a new grad audience.
  // Users can opt up to Mid/Senior on the Customize tab.
  //
  // NOTE: `occ.employmentGrowthPct` is the BLS 10-year projected change in
  // total jobs for this occupation. We translate it into a plausible annual
  // salary growth via `deriveSalaryGrowth` — the two are related but not
  // the same number.
  return {
    id: generateId(),
    name: occ.title,
    color: getNextColor(usedColors),
    occupation: occ,
    stage: 'entry',
    base: salaryRangeForStage(occ, 'entry'),
    growthPct: deriveSalaryGrowth(occ.employmentGrowthPct),
    probSecure: 0.5,
    benefitsMultiplier: 1.0,
    scores: Object.fromEntries(DIMENSIONS.map(d => [d.key, 5])),
  };
}

function buildCustomJob(usedColors: string[]): Job {
  return {
    id: generateId(),
    name: 'My Custom Career',
    color: getNextColor(usedColors),
    base: { lo: 45000, md: 60000, hi: 85000 },
    growthPct: 3,
    probSecure: 0.8,
    benefitsMultiplier: 1.0,
    scores: Object.fromEntries(DIMENSIONS.map(d => [d.key, 5])),
  };
}

export default function SearchTab({ jobs, onAddJob, onRemoveJob, onNavigate }: Props) {
  const usedColors = jobs.map(j => j.color);
  const canAdd = jobs.length < MAX_JOBS;

  // Rotating sample of popular entry-level jobs — re-picks on each mount so
  // repeat visitors see fresh suggestions. Excludes SOCs already added.
  const examples = useMemo(
    () => pickPopularExamples(4, jobs.map(j => j.occupation?.soc).filter((s): s is string => !!s)),
    // We intentionally roll once per visit (mount). Adding a job shouldn't
    // reshuffle the other three examples mid-session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const handleOccupationSelect = (occ: Occupation) => {
    if (!canAdd) return;
    onAddJob(buildJobFromOccupation(occ, usedColors));
  };

  const handleAddExample = (occ: Occupation) => {
    if (!canAdd) return;
    if (jobs.some(j => j.occupation?.soc === occ.soc)) return;
    onAddJob(buildJobFromOccupation(occ, usedColors));
  };

  const handleCreateCustom = () => {
    if (!canAdd) return;
    onAddJob(buildCustomJob(usedColors));
    onNavigate('jobs');
  };

  return (
    <div className="space-y-8">
      {/* Hero search */}
      <div className="text-center space-y-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
          What career are you exploring?
        </h2>
        <p className="text-slate-500 max-w-lg mx-auto">
          Search real Bureau of Labor Statistics jobs, or build a custom career to model your current role or a specific offer. Compare up to {MAX_JOBS}.
        </p>
        <div className="flex flex-col sm:flex-row items-stretch justify-center gap-2 max-w-xl mx-auto">
          <div className="flex-1">
            <OccupationSearch onSelect={handleOccupationSelect} />
          </div>
          <button
            type="button"
            onClick={handleCreateCustom}
            disabled={!canAdd}
            className={`shrink-0 px-4 py-2.5 rounded-lg border-2 border-dashed font-semibold text-sm transition-all ${
              canAdd
                ? 'border-indigo-300 text-indigo-600 hover:border-indigo-500 hover:bg-indigo-50 cursor-pointer'
                : 'border-slate-200 text-slate-300 cursor-not-allowed'
            }`}
          >
            + Create custom career
          </button>
        </div>
        {!canAdd && (
          <p className="text-sm text-amber-600 font-medium">
            Maximum of {MAX_JOBS} careers reached. Remove one to add another.
          </p>
        )}
      </div>

      {/* Added jobs preview */}
      {jobs.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest">
              Your careers ({jobs.length}/{MAX_JOBS})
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
                className="flex items-center gap-2 pl-3 pr-1 py-1.5 bg-white rounded-lg border border-slate-200 shadow-sm"
              >
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: job.color }} />
                <span className="text-sm font-medium text-slate-700">{job.name}</span>
                {!job.occupation && (
                  <span className="text-xs text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">Custom</span>
                )}
                <button
                  type="button"
                  onClick={() => onRemoveJob(job.id)}
                  aria-label={`Remove ${job.name}`}
                  className="ml-1 w-6 h-6 flex items-center justify-center rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <span className="text-base leading-none">×</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Try an example */}
      {examples.length > 0 && canAdd && (
        <div>
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-3">
            Try an example
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {examples.map(occ => {
              const alreadyAdded = jobs.some(j => j.occupation?.soc === occ.soc);
              return (
                <button
                  key={occ.soc}
                  onClick={() => handleAddExample(occ)}
                  disabled={alreadyAdded}
                  className={`text-left p-3 bg-white rounded-xl border border-slate-200 shadow-sm transition-all ${
                    alreadyAdded
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:border-indigo-300 hover:shadow-md cursor-pointer'
                  }`}
                >
                  <div className="text-xs text-slate-400 uppercase tracking-wide mb-1 truncate">
                    {occ.category}
                  </div>
                  <div className="font-semibold text-slate-900 text-sm leading-tight mb-1 line-clamp-2">
                    {occ.title}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-emerald-600 font-semibold">{fmtK(occ.p50)} median</span>
                    <span className="text-indigo-500">+ Add</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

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
