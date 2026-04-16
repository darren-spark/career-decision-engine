import { useMemo } from 'react';
import type { Job, SimResults } from '../types';
import { DIMENSIONS } from '../lib/simulation';

interface Props {
  jobs: Job[];
  results: SimResults;
  weights: Record<string, number>;
}

export default function FitMatrix({ jobs, results, weights }: Props) {
  const ranked = useMemo(() => {
    return jobs
      .map(job => ({ job, fit: results[job.id].fit }))
      .sort((a, b) => b.fit - a.fit);
  }, [jobs, results]);

  const maxFit = Math.max(1, ...ranked.map(r => r.fit));

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <h2 className="text-lg font-bold text-slate-900 mb-1">Fit Matrix</h2>
        <p className="text-sm text-slate-500 mb-5">
          Weighted fit scores based on YOUR priorities. The wider the bar, the better the match.
        </p>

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
                  {fit.toFixed(0)}
                </span>
              </div>

              {/* Overall bar */}
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-3">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${(fit / maxFit) * 100}%`, background: job.color }}
                />
              </div>

              {/* Dimension breakdown */}
              <div className="space-y-1.5">
                {DIMENSIONS.map(d => {
                  const score = job.scores[d.key];
                  const weight = weights[d.key];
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
                      <span className="text-[10px] text-slate-300 w-5 text-right">×{weight}</span>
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
