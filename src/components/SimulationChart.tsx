import { useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell
} from 'recharts';
import type { CompView, Job, SimResults, SimMode, ViewData } from '../types';
import { YRS } from '../lib/simulation';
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
  visible: string[];
  onToggleVisible: (id: string) => void;
  baselineJob: Job;
  onReseed: () => void;
  seed: number;
}

/** Scale a base-salary figure by the job's benefits multiplier when Total Comp is active. */
function scaled(job: Job, n: number, compView: CompView): number {
  if (compView === 'base') return n;
  return n * (job.benefitsMultiplier ?? 1);
}

function IncomeChart({ jobs, results, mode, compView, visible }: { jobs: Job[], results: SimResults, mode: SimMode, compView: CompView, visible: string[] }) {
  const view = (r: SimResults[string]): ViewData => mode === 'secured' ? r.secured : r.blended;

  const chartData = useMemo(() => {
    return Array.from({ length: YRS }, (_, y) => {
      const point: Record<string, unknown> = { year: `Year ${y + 1}` };
      jobs.filter(j => visible.includes(j.id)).forEach(j => {
        const d = view(results[j.id]);
        point[`${j.id}_p50`] = Math.round(scaled(j, d.yS[y].p50, compView));
        point[`${j.id}_p25`] = Math.round(scaled(j, d.yS[y].p25, compView));
        point[`${j.id}_p75`] = Math.round(scaled(j, d.yS[y].p75, compView));
      });
      return point;
    });
  }, [jobs, results, mode, compView, visible]);

  const visibleJobs = jobs.filter(j => visible.includes(j.id));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#64748b' }} />
        <YAxis tickFormatter={v => fmtK(v)} tick={{ fontSize: 11, fill: '#64748b' }} width={55} />
        <Tooltip
          formatter={(value, name) => {
            const nameStr = String(name);
            const jobId = nameStr.split('_')[0];
            const job = jobs.find(j => j.id === jobId);
            const metric = nameStr.split('_')[1];
            const metricLabel = metric === 'p50' ? 'Median' : metric === 'p25' ? '25th pctl' : '75th pctl';
            return [fmt(Number(value)), `${job?.name ?? ''} ${metricLabel}`];
          }}
          contentStyle={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 12 }}
        />
        {visibleJobs.map(j => (
          <Area
            key={`${j.id}_band`}
            type="monotone"
            dataKey={`${j.id}_p75`}
            stroke="none"
            fill={j.color}
            fillOpacity={0.08}
            stackId={j.id}
            name={`${j.id}_p75`}
          />
        ))}
        {visibleJobs.map(j => (
          <Area
            key={`${j.id}_line`}
            type="monotone"
            dataKey={`${j.id}_p50`}
            stroke={j.color}
            strokeWidth={2.5}
            fill="none"
            dot={{ r: 4, fill: j.color, strokeWidth: 0 }}
            name={`${j.id}_p50`}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

function HistogramCard({ job, result, mode, compView }: { job: Job, result: SimResults[string], mode: SimMode, compView: CompView }) {
  const d = mode === 'secured' ? result.secured : result.blended;
  const mult = compView === 'total' ? (job.benefitsMultiplier ?? 1) : 1;
  const histData = d.hist.map((count, i) => ({
    range: fmtK((d.hLo + i * d.bSz) * mult),
    count,
    value: (d.hLo + i * d.bSz + d.bSz / 2) * mult,
  }));

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="h-1" style={{ background: job.color }} />
      <div className="p-4">
        <div className="flex items-baseline justify-between mb-1">
          <span className="font-bold text-slate-900">{job.name}</span>
          <span className="text-sm text-slate-400">{Math.round(job.probSecure * 100)}% chance you land it</span>
        </div>

        <div className="flex gap-4 flex-wrap mb-3">
          {[
            { label: 'MEDIAN', value: fmt(scaled(job, d.tS.p50, compView)), color: job.color, big: true },
            { label: 'MEAN', value: fmt(scaled(job, d.tS.mean, compView)) },
            { label: '10th', value: fmt(scaled(job, d.tS.p10, compView)), color: '#ef4444' },
            { label: '90th', value: fmt(scaled(job, d.tS.p90, compView)), color: '#10b981' },
          ].map((s, i) => (
            <div key={i}>
              <div className="text-[10px] text-slate-400 uppercase font-medium">{s.label}</div>
              <div className={`font-bold ${s.big ? 'text-xl' : 'text-sm'}`} style={{ color: s.color || '#1e293b' }}>{s.value}</div>
            </div>
          ))}
        </div>

        <ResponsiveContainer width="100%" height={100}>
          <BarChart data={histData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
            <Tooltip
              formatter={(value) => [String(value), 'Simulations']}
              labelFormatter={(label) => `5yr total: ~${label}`}
              contentStyle={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 11 }}
            />
            <Bar dataKey="count" radius={[2, 2, 0, 0]}>
              {histData.map((_, i) => (
                <Cell key={i} fill={job.color} fillOpacity={0.5} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        <div className="flex gap-2 mt-3">
          {d.yS.map((s, y) => (
            <div key={y} className="flex-1 bg-slate-50 rounded-lg py-1 text-center">
              <div className="text-[10px] text-slate-400">Y{y + 1}</div>
              <div className="text-sm font-bold">{fmtK(scaled(job, s.p50, compView))}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function SimulationView({ jobs, results, mode, onModeChange, compView, onCompViewChange, visible, onToggleVisible, baselineJob, onReseed, seed }: Props) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <ModeToggle mode={mode} onChange={onModeChange} baselineName={baselineJob.name} />
        <button
          onClick={onReseed}
          className="self-start px-4 py-2 text-sm font-medium bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors"
        >
          🎲 Re-roll dice (Seed #{seed})
        </button>
      </div>

      <div className="flex justify-end">
        <CompToggle view={compView} onChange={onCompViewChange} />
      </div>

      {/* Job toggles */}
      <div className="flex flex-wrap gap-2">
        {jobs.map(job => (
          <button
            key={job.id}
            onClick={() => onToggleVisible(job.id)}
            className={`px-3 py-1.5 text-sm rounded-lg font-medium border transition-all ${
              visible.includes(job.id)
                ? 'border-current shadow-sm'
                : 'border-slate-200 text-slate-400 bg-slate-50'
            }`}
            style={visible.includes(job.id) ? { color: job.color, backgroundColor: job.color + '15', borderColor: job.color + '55' } : {}}
          >
            {job.name}
          </button>
        ))}
      </div>

      {/* Main chart */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <h3 className="font-bold text-slate-900 mb-1">
          Annual Income — {mode === 'secured' ? 'If Secured' : 'Probability-Weighted'}
          {compView === 'total' && <span className="text-sm font-normal text-slate-400 ml-2">· Total comp</span>}
        </h3>
        <p className="text-sm text-slate-400 mb-3">Line = median · Band = 25th–75th percentile</p>
        <IncomeChart jobs={jobs} results={results} mode={mode} compView={compView} visible={visible} />
      </div>

      {/* Per-job histograms */}
      <div className="space-y-3">
        {jobs.filter(j => visible.includes(j.id)).map(job => (
          <HistogramCard key={job.id} job={job} result={results[job.id]} mode={mode} compView={compView} />
        ))}
      </div>
    </div>
  );
}
