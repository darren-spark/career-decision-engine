import type { TabId } from '../../types';

interface Step {
  id: TabId;
  label: string;
  icon: string;
}

const steps: Step[] = [
  { id: 'search', label: 'Add Careers', icon: '🔍' },
  { id: 'jobs', label: 'Customize', icon: '✏️' },
  { id: 'weights', label: 'Priorities', icon: '⚖️' },
  { id: 'overview', label: 'Rankings', icon: '🏆' },
  { id: 'monte', label: 'Simulate', icon: '🎲' },
  { id: 'matrix', label: 'Fit Matrix', icon: '📊' },
];

interface Props {
  current: TabId;
  onChange: (tab: TabId) => void;
  jobCount: number;
}

export default function ProgressSteps({ current, onChange, jobCount }: Props) {
  const currentIndex = steps.findIndex(s => s.id === current);

  return (
    <div className="flex gap-1 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
      {steps.map((step, i) => {
        const isActive = step.id === current;
        const isPast = i < currentIndex;
        const isDisabled = step.id !== 'search' && jobCount === 0;

        return (
          <button
            key={step.id}
            onClick={() => !isDisabled && onChange(step.id)}
            disabled={isDisabled}
            className={`
              flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all
              ${isActive
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : isPast
                  ? 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                  : isDisabled
                    ? 'bg-slate-50 text-slate-300 cursor-not-allowed'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }
            `}
            aria-current={isActive ? 'step' : undefined}
          >
            <span className="text-base">{step.icon}</span>
            <span className="hidden sm:inline">{step.label}</span>
          </button>
        );
      })}
    </div>
  );
}
