import { useState, useRef, useEffect } from 'react';
import type { Occupation } from '../types';
import { searchOccupations } from '../lib/occupation-search';
import { fmt } from '../lib/utils';

interface Props {
  onSelect: (occ: Occupation) => void;
  placeholder?: string;
}

export default function OccupationSearch({ onSelect, placeholder = 'Search any career — e.g. "Marketing Manager"' }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Occupation[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.length >= 2) {
      const matches = searchOccupations(query, 8);
      setResults(matches);
      setIsOpen(matches.length > 0);
      setHighlighted(0);
    } else {
      setResults([]);
      setIsOpen(false);
    }
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node) &&
          inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (occ: Occupation) => {
    onSelect(occ);
    setQuery('');
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlighted(h => Math.min(h + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlighted(h => Math.max(h - 1, 0));
    } else if (e.key === 'Enter' && results[highlighted]) {
      e.preventDefault();
      handleSelect(results[highlighted]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative w-full">
      <div className="relative">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => { if (results.length > 0) setIsOpen(true); }}
          placeholder={placeholder}
          className="w-full pl-12 pr-4 py-4 text-lg bg-white border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder:text-slate-400"
          aria-label="Search for an occupation"
          aria-expanded={isOpen}
          aria-controls="occupation-results"
          role="combobox"
          aria-autocomplete="list"
        />
      </div>

      {isOpen && results.length > 0 && (
        <div
          ref={dropdownRef}
          id="occupation-results"
          role="listbox"
          className="search-dropdown absolute z-50 w-full mt-2 bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden max-h-80 overflow-y-auto"
        >
          {results.map((occ, i) => (
            <button
              key={occ.soc}
              role="option"
              aria-selected={i === highlighted}
              onClick={() => handleSelect(occ)}
              onMouseEnter={() => setHighlighted(i)}
              className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                i === highlighted ? 'bg-indigo-50' : 'hover:bg-slate-50'
              } ${i > 0 ? 'border-t border-slate-100' : ''}`}
            >
              <div className="min-w-0">
                <div className="font-medium text-slate-900 truncate">{occ.title}</div>
                <div className="text-sm text-slate-500">{occ.category} · SOC {occ.soc}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-semibold text-indigo-600">{fmt(occ.p50)}</div>
                <div className="text-xs text-slate-400">median</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
