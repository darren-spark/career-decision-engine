import { useMemo } from 'react';
import type { Job, SimResults } from '../types';
import { DIMENSIONS } from '../lib/simulation';

interface Props {
  jobs: Job[];
  results: SimResults;
  weights: Record<string, number>;
}

/** True when every dimension score is identical across every job — in which
 * case the weighted-average fit collapses to that single value and weights
 * have no visible effect on the headline number. */
function hasScoreVariance(jobs: Job[]): boolean {
  const all: number[] = [];
  for (const j of jobs) for (const d of DIMENSIONS) all.push(j.scores[d.key] ?? 5);
  return new Set(all).size > 1;
}

export default function FitMatrix({ jobs, results, weights }: Props) {
  const ranked = useMemo(() => {
    return jobs
      .map(job => ({ job, fit: results[job.id].fit }))
      .sort((a, b) => b.fit - a.fit);
  }, [jobs, results]);

  const scoresVary = hasScoreVariance(jobs);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <h2 className="text-lg font-bold text-slate-900 mb-1">Fit Matrix</h2>
        <p className="text-sm text-slate-500 mb-4">
          Weighted average of your dimension ratings. Score × weight for each of the 10 dimensions, normalized to a 0–10 scale.
        </p>

        {!scoresVary && (
          <div className="mb-5 px-4 py-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">
            <strong>Heads up:</strong> every career has the same 5/10 on every dimension right now, so the weighted average is always 5.0 no matter how you set priorities. Head to <strong>Customize</strong> and rate each career differently to see your priorities shift the ranking.
          </div>
        )}

        <div className="space-y-6">
          {ranked.map(({ job, fit }) => (
            <div key={job.id}>
              {/* Job header */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: job.color }} />
                  <span className="font-bold text-slate-900">{job.name}</span>
                </div>
                <span className="text-2xl font-bold" style={{ color: job.color }}>
                  {fit.toFixed(1)}
                  <span className="text-sm font-medium text-slate-400">/10</span>
                </span>
              </div>

              {/* Overall bar */}
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-3">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (fit / 10) * 100)}%`, background: job.color }}
                />
              </div>

              {/* Dimension breakdown */}
              <div className="space-y-1.5">
                {DIMENSIONS.map(d => {
                  const score = job.scores[d.key];
                  const weight = weights[d.key];
                  // High-weight rows stand out so priority shifts are visible
                  // even when every score happens to be 5.
                  const weightEmphasis =
                    weight >= 8 ? 'bg-indigo-100 text-indigo-700'
                    : weight >= 6 ? 'bg-slate-100 text-slate-600'
                    : weight <= 3 ? 'bg-slate-50 text-slate-300'
                    : 'bg-slate-100 text-slate-500';
                  return (
                    <div key={d.key} className="flex items-center gap-2">
                      <span className="text-sm w-5 text-center">{d.icon}</span>
                      <span className="text-xs text-slate-500 w-28 truncate">{d.label}</span>
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${score * 10}%`, background: job.color, opacity: 0.7 }}
                        />
                      </div>
                      <span className="text-xs font-bold w-5 text-right" style={{ color: job.color }}>
                        {score}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded tabular-nums ${weightEmphasis}`}
                        title={`Your priority weight: ${weight}/10`}
                      >
                        ×{weight}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
