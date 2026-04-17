import type { CompView } from '../types';

interface Props {
  view: CompView;
  onChange: (view: CompView) => void;
}

export default function CompToggle({ view, onChange }: Props) {
  return (
    <div className="inline-flex items-center gap-2 bg-slate-100 rounded-lg p-1" role="group" aria-label="Compensation view">
      <span className="pl-2 pr-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Show</span>
      <button
        type="button"
        onClick={() => onChange('base')}
        aria-pressed={view === 'base'}
        className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
          view === 'base' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
        }`}
      >
        Base salary
      </button>
      <button
        type="button"
        onClick={() => onChange('total')}
        aria-pressed={view === 'total'}
        className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
          view === 'total' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
        }`}
        title="Base × per-job benefits multiplier (retirement, healthcare, etc.)"
      >
        Total comp
      </button>
    </div>
  );
}
