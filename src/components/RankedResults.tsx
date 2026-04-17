import { useMemo, useState } from 'react';
import type { CompView, Job, SimResults, SimMode } from '../types';
import { fmt, fmtK } from '../lib/utils';
import ModeToggle from './ModeToggle';
import CompToggle from './CompToggle';

interface Props {
  jobs: Job[];
  results: SimResults;
  mode: SimMode;
  onModeChange: (mode: SimMode) => void;
  compView: CompView;
  onCompViewChange: (view: CompView) => void;
  baselineJob: Job;
}

/** Scale a base-salary figure by the job's benefits multiplier when Total Comp is active. */
function scaled(job: Job, n: number, compView: CompView): number {
  if (compView === 'base') return n;
  return n * (job.benefitsMultiplier ?? 1);
}

export default function RankedResults({
  jobs,
  results,
  mode,
  onModeChange,
  compView,
  onCompViewChange,
  baselineJob,
}: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const ranked = useMemo(() => {
    const view = (r: SimResults[string]) => mode === 'secured' ? r.secured : r.blended;
    const baseMed = scaled(baselineJob, view(results[baselineJob.id]).tS.p50, compView);
    return jobs.map(job => {
      const r = results[job.id];
      const d = view(r);
      const med = scaled(job, d.tS.p50, compView);
      const std = scaled(job, d.tS.std, compView);
      const sh = std > 0 ? (med - baseMed) / std : 0;
      const comp = r.fit * 0.4 + (med / 10000) * 0.3 + sh * 20 * 0.3;
      return { job, r, d, sh, comp };
    }).sort((a, b) => {
      // Primary sort: Fit (the headline score we show).
      // Tiebreaker: composite income + risk-adjusted edge.
      if (Math.abs(b.r.fit - a.r.fit) > 0.05) return b.r.fit - a.r.fit;
      return b.comp - a.comp;
    });
  }, [jobs, results, mode, compView, baselineJob]);

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="space-y-4">
      <ModeToggle mode={mode} onChange={onModeChange} baselineName={baselineJob.name} />

      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
          Ranked by Fit · Ties broken by Income & Risk-Adjusted Edge
        </div>
        <CompToggle view={compView} onChange={onCompViewChange} />
      </div>

      <div className="space-y-3">
        {ranked.map(({ job, r, d }, i) => {
          const isExpanded = expanded === job.id;
          return (
            <div
              key={job.id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setExpanded(isExpanded ? null : job.id)}
            >
              <div className="h-1" style={{ background: job.color }} />
              <div className="p-4">
                {/* Header row */}
                <div className="flex items-center gap-3">
                  <div className="text-2xl">{medals[i] || `#${i + 1}`}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{job.name}</span>
                      {job.id === baselineJob.id && (
                        <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
                          BASELINE
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-slate-500">
                      {compView === 'total' ? 'Total comp' : 'Base'} {fmtK(scaled(job, job.base.md, compView))} · Growth {job.growthPct}%/yr · {Math.round(job.probSecure * 100)}% chance you land it
                      {compView === 'total' && job.benefitsMultiplier && job.benefitsMultiplier !== 1 && (
                        <span className="text-slate-400"> · {job.benefitsMultiplier.toFixed(2)}× benefits</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-2xl font-bold leading-none" style={{ color: job.color }}>
                      {r.fit.toFixed(1)}
                      <span className="text-sm font-medium text-slate-400">/10</span>
                    </div>
                    <div className="text-[10px] text-slate-400 uppercase tracking-wide mt-1">Fit Score</div>
                  </div>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-4 gap-2 mt-3">
                  {[
                    { label: 'CHANCE YOU LAND IT', value: `${Math.round(job.probSecure * 100)}%`, color: job.probSecure >= 0.5 ? '#10b981' : job.probSecure >= 0.2 ? '#f59e0b' : '#ef4444' },
                    { label: 'YR 3 MED', value: fmtK(scaled(job, d.yS[2].p50, compView)) },
                    { label: '5YR TOTAL', value: fmt(scaled(job, d.tS.p50, compView)), color: '#10b981' },
                    { label: '10–90 %', value: `${fmtK(scaled(job, d.tS.p10, compView))}–${fmtK(scaled(job, d.tS.p90, compView))}` },
                  ].map((stat, j) => (
                    <div key={j} className="bg-slate-50 rounded-lg px-2 py-1.5 text-center">
                      <div className="text-[10px] text-slate-400 uppercase font-medium">{stat.label}</div>
                      <div className="text-sm font-bold" style={{ color: stat.color || '#1e293b' }}>{stat.value}</div>
                    </div>
                  ))}
                </div>

                {/* Expanded details */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">
                    {/* Two mode comparison */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-100">
                        <div className="text-xs font-bold text-emerald-700 mb-2">IF I GET IT</div>
                        <div className="text-xs text-slate-500">Median 5yr:</div>
                        <div className="text-lg font-bold text-emerald-700">{fmt(scaled(job, r.secured.tS.p50, compView))}</div>
                        <div className="text-xs mt-1">
                          <span className="text-slate-400">Yr3:</span> <strong>{fmtK(scaled(job, r.secured.yS[2].p50, compView))}</strong>
                          <span className="text-slate-400 ml-2">Yr5:</span> <strong>{fmtK(scaled(job, r.secured.yS[4].p50, compView))}</strong>
                        </div>
                      </div>
                      <div className="bg-indigo-50 rounded-lg p-3 border border-indigo-100">
                        <div className="text-xs font-bold text-indigo-700 mb-2">EXPECTED VALUE</div>
                        <div className="text-xs text-slate-500">Median 5yr:</div>
                        <div className="text-lg font-bold text-indigo-700">{fmt(scaled(job, r.blended.tS.p50, compView))}</div>
                        <div className="text-xs mt-1">
                          <span className="text-slate-400">Yr3:</span> <strong>{fmtK(scaled(job, r.blended.yS[2].p50, compView))}</strong>
                          <span className="text-slate-400 ml-2">Yr5:</span> <strong>{fmtK(scaled(job, r.blended.yS[4].p50, compView))}</strong>
                        </div>
                      </div>
                    </div>

                    {/* Year-by-year */}
                    <div>
                      <div className="text-xs text-slate-400 mb-2">Year-by-year median ({mode === 'secured' ? 'if secured' : 'expected'}):</div>
                      <div className="flex gap-2">
                        {d.yS.map((s, y) => (
                          <div key={y} className="flex-1 bg-slate-50 rounded-lg py-1.5 text-center">
                            <div className="text-[10px] text-slate-400">Y{y + 1}</div>
                            <div className="text-sm font-bold">{fmtK(scaled(job, s.p50, compView))}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Expand hint */}
                <div className="mt-2 text-center">
                  <span className="text-xs text-slate-300">
                    {isExpanded ? '▲ collapse' : '▼ tap to expand'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
