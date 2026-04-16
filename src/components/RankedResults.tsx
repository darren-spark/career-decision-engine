import { useMemo, useState } from 'react';
import type { Job, SimResults, SimMode } from '../types';
import { fmt, fmtK } from '../lib/utils';
import ModeToggle from './ModeToggle';

interface Props {
  jobs: Job[];
  results: SimResults;
  mode: SimMode;
  onModeChange: (mode: SimMode) => void;
  baselineJob: Job;
}

export default function RankedResults({ jobs, results, mode, onModeChange, baselineJob }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const ranked = useMemo(() => {
    const view = (r: SimResults[string]) => mode === 'secured' ? r.secured : r.blended;
    const baseMed = view(results[baselineJob.id]).tS.p50;
    return jobs.map(job => {
      const r = results[job.id];
      const d = view(r);
      const sh = d.tS.std > 0 ? (d.tS.p50 - baseMed) / d.tS.std : 0;
      const comp = r.fit * 0.4 + (d.tS.p50 / 10000) * 0.3 + sh * 20 * 0.3;
      return { job, r, d, sh, comp };
    }).sort((a, b) => b.comp - a.comp);
  }, [jobs, results, mode, baselineJob]);

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="space-y-4">
      <ModeToggle mode={mode} onChange={onModeChange} baselineName={baselineJob.name} />

      <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
        Ranked by Fit × Income × Risk-Adjusted Edge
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
                      Base {fmtK(job.base.md)} · Growth {job.growthPct}%/yr · P(land) {Math.round(job.probSecure * 100)}%
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-2xl font-bold" style={{ color: job.color }}>
                      {r.fit.toFixed(0)}
                    </div>
                    <div className="text-xs text-slate-400 uppercase">Fit Score</div>
                  </div>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-4 gap-2 mt-3">
                  {[
                    { label: 'P(LAND)', value: `${Math.round(job.probSecure * 100)}%`, color: job.probSecure >= 0.5 ? '#10b981' : job.probSecure >= 0.2 ? '#f59e0b' : '#ef4444' },
                    { label: 'YR 3 MED', value: fmtK(d.yS[2].p50) },
                    { label: '5YR TOTAL', value: fmt(d.tS.p50), color: '#10b981' },
                    { label: '10–90 %', value: `${fmtK(d.tS.p10)}–${fmtK(d.tS.p90)}` },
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
                        <div className="text-lg font-bold text-emerald-700">{fmt(r.secured.tS.p50)}</div>
                        <div className="text-xs mt-1">
                          <span className="text-slate-400">Yr3:</span> <strong>{fmtK(r.secured.yS[2].p50)}</strong>
                          <span className="text-slate-400 ml-2">Yr5:</span> <strong>{fmtK(r.secured.yS[4].p50)}</strong>
                        </div>
                      </div>
                      <div className="bg-indigo-50 rounded-lg p-3 border border-indigo-100">
                        <div className="text-xs font-bold text-indigo-700 mb-2">EXPECTED VALUE</div>
                        <div className="text-xs text-slate-500">Median 5yr:</div>
                        <div className="text-lg font-bold text-indigo-700">{fmt(r.blended.tS.p50)}</div>
                        <div className="text-xs mt-1">
                          <span className="text-slate-400">Yr3:</span> <strong>{fmtK(r.blended.yS[2].p50)}</strong>
                          <span className="text-slate-400 ml-2">Yr5:</span> <strong>{fmtK(r.blended.yS[4].p50)}</strong>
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
                            <div className="text-sm font-bold">{fmtK(s.p50)}</div>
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
