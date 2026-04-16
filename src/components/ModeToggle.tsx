import type { SimMode } from '../types';

interface Props {
  mode: SimMode;
  onChange: (mode: SimMode) => void;
  baselineName: string;
}

export default function ModeToggle({ mode, onChange, baselineName }: Props) {
  return (
    <div className="space-y-3">
      <div className="inline-flex bg-slate-100 rounded-lg p-1">
        <button
          onClick={() => onChange('secured')}
          className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
            mode === 'secured'
              ? 'bg-emerald-500 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          ✓ If I Get It
        </button>
        <button
          onClick={() => onChange('blended')}
          className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
            mode === 'blended'
              ? 'bg-indigo-500 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Σ Expected Value
        </button>
      </div>

      <div className={`text-sm p-3 rounded-lg border ${
        mode === 'secured'
          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
          : 'bg-indigo-50 border-indigo-200 text-indigo-800'
      }`}>
        {mode === 'secured' ? (
          <span><strong>If I Get It</strong> — Assume you land this job. Shows income distribution for this role alone. Great for comparing offers head-to-head.</span>
        ) : (
          <span><strong>Expected Value</strong> — Probability-weighted outcomes. If a path has 30% odds, 70% of simulations fall back to your baseline (<strong>{baselineName}</strong>). This is what you should actually plan around.</span>
        )}
      </div>
    </div>
  );
}
