import { useState, useMemo, useEffect, useCallback } from 'react';
import type { CompView, Job, SimMode, TabId } from './types';
import { DIMENSIONS, SIMS, YRS, runSim } from './lib/simulation';
import { MAX_JOBS } from './lib/utils';
import { saveState, loadState } from './lib/storage';
import ProgressSteps from './components/ui/ProgressSteps';
import SearchTab from './components/SearchTab';
import JobCard from './components/JobCard';
import WeightSliders from './components/WeightSliders';
import RankedResults from './components/RankedResults';
import SimulationView from './components/SimulationChart';
import FitMatrix from './components/FitMatrix';

function App() {
  // Load saved state or start fresh
  const saved = useMemo(() => loadState(), []);

  const [jobs, setJobs] = useState<Job[]>(saved?.jobs || []);
  const [weights, setWeights] = useState<Record<string, number>>(
    saved?.weights || Object.fromEntries(DIMENSIONS.map(d => [d.key, d.defaultWeight]))
  );
  const [seed, setSeed] = useState(saved?.seed || 42);
  const [tab, setTab] = useState<TabId>('search');
  const [visible, setVisible] = useState<string[]>([]);
  const [mode, setMode] = useState<SimMode>('secured');
  const [compView, setCompView] = useState<CompView>('base');

  // Keep visible in sync with jobs
  useEffect(() => {
    setVisible(prev => {
      const jobIds = new Set(jobs.map(j => j.id));
      const updated = prev.filter(id => jobIds.has(id));
      const newIds = jobs.filter(j => !updated.includes(j.id)).map(j => j.id);
      return [...updated, ...newIds];
    });
  }, [jobs]);

  // Auto-save to localStorage
  useEffect(() => {
    saveState({ jobs, weights, seed });
  }, [jobs, weights, seed]);

  // Run simulation
  const results = useMemo(() => {
    if (jobs.length === 0) return null;
    return runSim(jobs, weights, seed);
  }, [jobs, weights, seed]);

  // Baseline job (highest probability)
  const baselineJob = useMemo(() => {
    if (jobs.length === 0) return null;
    return [...jobs].sort((a, b) => b.probSecure - a.probSecure)[0];
  }, [jobs]);

  const addJob = useCallback((job: Job) => {
    setJobs(prev => {
      if (prev.length >= MAX_JOBS) return prev;
      return [...prev, job];
    });
  }, []);

  const updateJob = useCallback((id: string, next: Job) => {
    setJobs(prev => prev.map(j => j.id === id ? next : j));
  }, []);

  const removeJob = useCallback((id: string) => {
    setJobs(prev => prev.filter(j => j.id !== id));
  }, []);

  const toggleVisible = useCallback((id: string) => {
    setVisible(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }, []);

  const resetAll = useCallback(() => {
    setJobs([]);
    setWeights(Object.fromEntries(DIMENSIONS.map(d => [d.key, d.defaultWeight])));
    setSeed(42);
    setTab('search');
  }, []);

  const needsJobs = tab !== 'search' && jobs.length === 0;
  const activeTab = needsJobs ? 'search' : tab;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Career Decision Engine</div>
              <h1 className="text-lg font-bold text-slate-900">Monte Carlo Simulator</h1>
            </div>
            <div className="flex items-center gap-3">
              {jobs.length > 0 && (
                <span className="text-xs text-slate-400">
                  {SIMS.toLocaleString()} sims × {YRS} years
                </span>
              )}
              <button
                onClick={resetAll}
                className="text-xs text-slate-400 hover:text-rose-500 transition-colors"
                title="Start fresh"
              >
                Reset
              </button>
            </div>
          </div>
          <ProgressSteps current={activeTab} onChange={setTab} jobCount={jobs.length} />
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Search / Add Careers */}
        {activeTab === 'search' && (
          <SearchTab
            jobs={jobs}
            onAddJob={addJob}
            onRemoveJob={removeJob}
            onNavigate={setTab}
          />
        )}

        {/* Customize Jobs */}
        {activeTab === 'jobs' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Customize Your Careers</h2>
              <span className="text-sm text-slate-400">{jobs.length}/{MAX_JOBS} careers</span>
            </div>
            {jobs.map(job => (
              <JobCard
                key={job.id}
                job={job}
                onChange={next => updateJob(job.id, next)}
                onRemove={() => removeJob(job.id)}
                canRemove={jobs.length > 1}
              />
            ))}
            <p className="text-sm text-slate-400 italic">
              The job with the highest probability of landing is automatically your "baseline" in Expected Value mode.
            </p>
          </div>
        )}

        {/* Weights */}
        {activeTab === 'weights' && (
          <WeightSliders weights={weights} onChange={setWeights} />
        )}

        {/* Ranked Results */}
        {activeTab === 'overview' && results && baselineJob && (
          <RankedResults
            jobs={jobs}
            results={results}
            mode={mode}
            onModeChange={setMode}
            compView={compView}
            onCompViewChange={setCompView}
            baselineJob={baselineJob}
          />
        )}

        {/* Monte Carlo Simulations */}
        {activeTab === 'monte' && results && baselineJob && (
          <SimulationView
            jobs={jobs}
            results={results}
            mode={mode}
            onModeChange={setMode}
            compView={compView}
            onCompViewChange={setCompView}
            visible={visible}
            onToggleVisible={toggleVisible}
            baselineJob={baselineJob}
            onReseed={() => setSeed(s => s + 1)}
            seed={seed}
          />
        )}

        {/* Fit Matrix */}
        {activeTab === 'matrix' && results && (
          <FitMatrix jobs={jobs} results={results} weights={weights} />
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto px-4 py-8 mt-8 border-t border-slate-200">
        <div className="text-sm text-slate-400 space-y-2">
          <p>
            <strong className="text-slate-500">The big idea:</strong> Career decisions aren't single-point guesses — each option is a <em>distribution</em> of possible outcomes with uncertainty baked in. Monte Carlo simulates many possible futures so you see the range of what could happen, not a fake-precise single number.
          </p>
          <p className="text-xs">
            Salary data: Bureau of Labor Statistics, Occupational Employment & Wage Statistics (OES).
            Built with Claude · Seed #{seed}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
