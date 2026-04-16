import { DIMENSIONS } from '../lib/simulation';

interface Props {
  weights: Record<string, number>;
  onChange: (weights: Record<string, number>) => void;
}

export default function WeightSliders({ weights, onChange }: Props) {
  const setWeight = (key: string, val: number) => {
    onChange({ ...weights, [key]: val });
  };

  const resetAll = () => {
    onChange(Object.fromEntries(DIMENSIONS.map(d => [d.key, d.defaultWeight])));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-1">What matters most to you?</h2>
        <p className="text-sm text-slate-500 mb-6">
          Drag each slider to reflect YOUR priorities. A "10" means this dimension is absolutely critical; a "1" means you barely care. All simulations update instantly.
        </p>

        <div className="space-y-5">
          {DIMENSIONS.map(d => (
            <div key={d.key}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{d.icon}</span>
                  <span className="text-sm font-medium text-slate-700">{d.label}</span>
                </div>
                <span className="text-lg font-bold text-indigo-600 tabular-nums w-8 text-right">
                  {weights[d.key]}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={weights[d.key]}
                onChange={e => setWeight(d.key, +e.target.value)}
                className="w-full"
                aria-label={`${d.label} importance: ${weights[d.key]} out of 10`}
              />
              <div className="flex justify-between text-xs text-slate-300 mt-0.5">
                <span>Don't care</span>
                <span>Critical</span>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={resetAll}
          className="mt-6 w-full py-2.5 text-sm font-medium text-slate-500 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors"
        >
          Reset all to 5
        </button>
      </div>
    </div>
  );
}
