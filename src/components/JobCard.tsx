import { DIMENSIONS } from '../lib/simulation';
import type { CareerStage, Job } from '../types';
import { CAREER_STAGES, fmt, salaryRangeForStage } from '../lib/utils';

const DELAY_PRESETS: { label: string; delayYears: number; delayIncome: number }[] = [
  { label: 'PhD (4yr stipend ~$24k)', delayYears: 4, delayIncome: 24000 },
  { label: 'Law school (3yr, -$45k/yr)', delayYears: 3, delayIncome: -45000 },
  { label: 'Med school (4yr, -$65k/yr)', delayYears: 4, delayIncome: -65000 },
  { label: 'MBA (2yr, -$60k/yr)', delayYears: 2, delayIncome: -60000 },
  { label: 'Military (4yr, ~$40k)', delayYears: 4, delayIncome: 40000 },
];

interface Props {
  job: Job;
  onChange: (job: Job) => void;
  onRemove: () => void;
  canRemove: boolean;
}

export default function JobCard({ job, onChange, onRemove, canRemove }: Props) {
  const set = (path: string, val: number | string) => {
    const next = structuredClone(job);
    const keys = path.split('.');
    let obj: Record<string, unknown> = next as unknown as Record<string, unknown>;
    for (let i = 0; i < keys.length - 1; i++) {
      obj = obj[keys[i]] as Record<string, unknown>;
    }
    obj[keys[keys.length - 1]] = val;
    onChange(next);
  };

  const setStage = (stage: CareerStage) => {
    if (!job.occupation) return;
    const next = structuredClone(job);
    next.stage = stage;
    next.base = salaryRangeForStage(job.occupation, stage);
    onChange(next);
  };

  const currentStage: CareerStage = job.stage ?? 'entry';
  const hasDelay = (job.delayYears ?? 0) > 0;

  const toggleDelay = () => {
    const next = structuredClone(job);
    if (hasDelay) {
      next.delayYears = 0;
      next.delayIncome = 0;
    } else {
      next.delayYears = 2;
      next.delayIncome = 0;
    }
    onChange(next);
  };

  const applyPreset = (preset: typeof DELAY_PRESETS[number]) => {
    const next = structuredClone(job);
    next.delayYears = preset.delayYears;
    next.delayIncome = preset.delayIncome;
    onChange(next);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header bar with color */}
      <div className="h-1.5" style={{ background: job.color }} />
      <div className="p-5">
        {/* Name and controls */}
        <div className="flex items-center gap-3 mb-4">
          <input
            type="color"
            value={job.color}
            onChange={e => set('color', e.target.value)}
            className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0"
            aria-label="Job color"
          />
          <input
            type="text"
            value={job.name}
            onChange={e => set('name', e.target.value)}
            className="flex-1 text-lg font-semibold bg-transparent border-b-2 border-transparent focus:border-indigo-500 outline-none py-1"
            aria-label="Job name"
          />
          {canRemove && (
            <button
              onClick={onRemove}
              className="text-sm text-rose-500 hover:text-rose-700 hover:bg-rose-50 px-3 py-1 rounded-lg transition-colors"
              aria-label={`Remove ${job.name}`}
            >
              Remove
            </button>
          )}
        </div>

        {/* BLS data badge */}
        {job.occupation && (
          <div className="mb-4 px-3 py-2 bg-indigo-50 rounded-lg text-sm text-indigo-700 flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span>Salary data from BLS for <strong>{job.occupation.title}</strong> (SOC {job.occupation.soc})</span>
          </div>
        )}

        {/* Career stage selector — only for BLS-backed jobs */}
        {job.occupation && (
          <div className="mb-4">
            <div className="flex items-baseline justify-between mb-1.5">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Career Stage</span>
              <span className="text-xs text-slate-400">
                Anchors salary to BLS percentiles
              </span>
            </div>
            <div className="inline-flex rounded-lg bg-slate-100 p-1 w-full" role="group" aria-label="Career stage">
              {CAREER_STAGES.map(s => {
                const active = currentStage === s.key;
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setStage(s.key)}
                    className={`flex-1 px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${
                      active ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                    title={s.hint}
                    aria-pressed={active}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-400 mt-1.5">
              {CAREER_STAGES.find(s => s.key === currentStage)?.hint}
            </p>
          </div>
        )}

        {/* Salary inputs */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            { label: 'Low (P10)', key: 'base.lo', hint: '10th percentile' },
            { label: 'Expected (Median)', key: 'base.md', hint: '50th percentile' },
            { label: 'High (P90)', key: 'base.hi', hint: '90th percentile' },
          ].map(field => (
            <label key={field.key} className="block">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">{field.label}</span>
              <div className="relative mt-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
                <input
                  type="number"
                  value={job.base[field.key.split('.')[1] as 'lo' | 'md' | 'hi']}
                  onChange={e => set(field.key, +e.target.value)}
                  className="w-full pl-7 pr-2 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 outline-none"
                  aria-label={field.hint}
                />
              </div>
            </label>
          ))}
        </div>

        {/* Growth & Probability */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <label className="block">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Annual Salary Growth %</span>
            <input
              type="number"
              step="0.5"
              value={job.growthPct}
              onChange={e => set('growthPct', +e.target.value)}
              className="w-full mt-1 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 outline-none"
            />
            {job.occupation && (
              <span className="text-[11px] text-slate-400 mt-1 block">
                BLS projects {job.occupation.employmentGrowthPct}% job growth for this field over 10 years
              </span>
            )}
          </label>
          <label className="block">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Chance of Landing (0–100%)</span>
            <div className="flex items-center gap-2 mt-1">
              <input
                type="range"
                min="0"
                max="100"
                value={Math.round(job.probSecure * 100)}
                onChange={e => set('probSecure', +e.target.value / 100)}
                className="flex-1"
              />
              <span className="text-sm font-semibold text-indigo-600 w-10 text-right">
                {Math.round(job.probSecure * 100)}%
              </span>
            </div>
          </label>
        </div>

        {/* Benefits multiplier — drives the Total Comp toggle in Rankings/Simulate */}
        <label className="block mb-4">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Benefits Multiplier</span>
            <span className="text-xs text-slate-400">
              {`1.0 = base only · Gov ≈ 1.3 · Corporate ≈ 1.2 · Freelance ≈ 0.85`}
            </span>
          </div>
          <div className="flex items-center gap-3 mt-1">
            <input
              type="range"
              min="80"
              max="160"
              step="1"
              value={Math.round((job.benefitsMultiplier ?? 1.0) * 100)}
              onChange={e => set('benefitsMultiplier', +e.target.value / 100)}
              className="flex-1"
              aria-label="Benefits multiplier"
            />
            <span className="text-sm font-semibold text-slate-700 w-14 text-right">
              {((job.benefitsMultiplier ?? 1.0)).toFixed(2)}×
            </span>
          </div>
        </label>

        {/* Delayed Path */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Delayed Start</span>
              {hasDelay && (
                <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full font-medium">
                  {job.delayYears} yr delay
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={toggleDelay}
              className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${
                hasDelay
                  ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {hasDelay ? 'Remove delay' : 'Add delayed start'}
            </button>
          </div>

          {hasDelay && (
            <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 space-y-3">
              {/* Quick presets */}
              <div>
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wide block mb-1.5">Quick presets</span>
                <div className="flex flex-wrap gap-1.5">
                  {DELAY_PRESETS.map(p => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => applyPreset(p)}
                      className="text-xs px-2 py-1 bg-white border border-amber-200 rounded-md text-amber-800 hover:bg-amber-100 transition-colors"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Delay years slider */}
              <label className="block">
                <span className="text-xs font-medium text-slate-600">Years before salary begins</span>
                <div className="flex items-center gap-3 mt-1">
                  <input
                    type="range"
                    min="1"
                    max="4"
                    value={job.delayYears ?? 1}
                    onChange={e => set('delayYears', +e.target.value)}
                    className="flex-1"
                    aria-label="Delay years"
                  />
                  <span className="text-sm font-bold text-amber-700 w-14 text-right">
                    {job.delayYears} yr{(job.delayYears ?? 1) !== 1 ? 's' : ''}
                  </span>
                </div>
              </label>

              {/* Delay income */}
              <label className="block">
                <span className="text-xs font-medium text-slate-600">Annual income during delay</span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Stipend/fellowship = positive · Self-funded with no income = 0 · Net tuition cost = negative
                </p>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
                  <input
                    type="number"
                    step="1000"
                    value={job.delayIncome ?? 0}
                    onChange={e => set('delayIncome', +e.target.value)}
                    className="w-full pl-7 pr-2 py-2 bg-white border border-amber-200 rounded-lg text-sm font-medium focus:border-amber-500 focus:ring-2 focus:ring-amber-500/10 outline-none"
                    aria-label="Annual income during delay"
                  />
                </div>
              </label>

              <p className="text-[11px] text-slate-400">
                The chart shows delay-period income for years 1–{job.delayYears}. Career salary (drawn from your range above) kicks in at year {(job.delayYears ?? 1) + 1}.
              </p>
            </div>
          )}
        </div>

        {/* Dimension scores */}
        <details className="group">
          <summary className="text-sm font-semibold text-indigo-600 cursor-pointer flex items-center gap-1 hover:text-indigo-700">
            <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
            Rate this job on 10 dimensions
          </summary>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
            {DIMENSIONS.map(d => (
              <div key={d.key} className="flex items-center gap-2">
                <span className="text-base w-6 text-center">{d.icon}</span>
                <span className="text-sm text-slate-600 w-28 truncate">{d.label}</span>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={job.scores[d.key]}
                  onChange={e => set(`scores.${d.key}`, +e.target.value)}
                  className="flex-1"
                  aria-label={`${d.label} score`}
                />
                <span className="text-sm font-bold w-6 text-right" style={{ color: job.color }}>
                  {job.scores[d.key]}
                </span>
              </div>
            ))}
          </div>
        </details>

        {/* Quick summary */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-4 text-sm text-slate-500">
          <span>Base: <strong className="text-slate-700">{fmt(job.base.md)}</strong></span>
          <span>Growth: <strong className="text-slate-700">{job.growthPct}%/yr</strong></span>
          <span>Odds: <strong className={job.probSecure >= 0.5 ? 'text-emerald-600' : job.probSecure >= 0.2 ? 'text-amber-600' : 'text-rose-600'}>
            {Math.round(job.probSecure * 100)}%
          </strong></span>
          {hasDelay && (
            <span className="text-amber-600">
              Delay: <strong>{job.delayYears} yr @ {fmt(job.delayIncome ?? 0)}/yr</strong>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
