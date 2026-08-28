import React from 'react';
import { Search, Filter, RefreshCw, Compass } from 'lucide-react';
import { FilterState, RunSurface } from '../types';

interface FilterBarProps {
  filter: FilterState;
  setFilter: React.Dispatch<React.SetStateAction<FilterState>>;
  totalRunsCount: number;
  filteredRunsCount: number;
}

const SURFACES: ('all' | RunSurface)[] = ['all', 'Road', 'Trail', 'Track', 'Park / Gravel', 'Mixed'];

const DISTANCES = [
  { id: 'all', label: 'All Distances' },
  { id: 'under5', label: '< 5K' },
  { id: '5to10', label: '5K - 10K' },
  { id: '10to15', label: '10K - 15K' },
  { id: '15plus', label: '15K+' },
] as const;

export const FilterBar: React.FC<FilterBarProps> = ({
  filter,
  setFilter,
  totalRunsCount,
  filteredRunsCount,
}) => {
  const isFiltered =
    filter.searchQuery !== '' ||
    filter.distanceRange !== 'all' ||
    filter.surface !== 'all';

  const resetFilters = () => {
    setFilter({
      searchQuery: '',
      distanceRange: 'all',
      surface: 'all',
      pace: 'all',
      timeframe: 'all',
    });
  };

  return (
    <div
      id="filter-bar"
      className="bg-white border-4 border-black p-4 mb-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-3"
    >
      {/* Top Search Input */}
      <div className="flex gap-2">
        <div className="relative flex-grow">
          <Search className="w-4 h-4 text-black absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by neighborhood, title, host, or surface..."
            value={filter.searchQuery}
            onChange={(e) =>
              setFilter((prev) => ({ ...prev, searchQuery: e.target.value }))
            }
            className="w-full bg-[#FFFCF0] border-2 border-black pl-9 pr-3 py-2 text-xs font-bold text-black focus:outline-none focus:bg-white"
          />
        </div>

        {isFiltered && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-1 bg-gray-100 hover:bg-gray-200 border-2 border-black px-3 py-2 text-xs font-black uppercase brutal-btn cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        )}
      </div>

      {/* Filter Pills Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t-2 border-black/10 text-xs">
        {/* Distance Range Filter */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-black uppercase text-[10px] text-gray-500 mr-1">
            Distance:
          </span>
          {DISTANCES.map((d) => (
            <button
              key={d.id}
              onClick={() =>
                setFilter((prev) => ({ ...prev, distanceRange: d.id }))
              }
              className={`px-2.5 py-1 text-[11px] font-black uppercase border transition-all cursor-pointer ${
                filter.distanceRange === d.id
                  ? 'bg-black text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                  : 'bg-[#FFFCF0] text-black border-black hover:bg-yellow-100'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        {/* Surface Filter */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-black uppercase text-[10px] text-gray-500 mr-1">
            Surface:
          </span>
          {SURFACES.map((s) => (
            <button
              key={s}
              onClick={() =>
                setFilter((prev) => ({ ...prev, surface: s }))
              }
              className={`px-2.5 py-1 text-[11px] font-black uppercase border transition-all cursor-pointer ${
                filter.surface === s
                  ? 'bg-[#3B82F6] text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                  : 'bg-[#FFFCF0] text-black border-black hover:bg-blue-50'
              }`}
            >
              {s === 'all' ? 'All' : s}
            </button>
          ))}
        </div>

        {/* Results Counter */}
        <div className="text-[11px] font-black text-gray-600 ml-auto">
          Showing <span className="text-black font-mono font-black">{filteredRunsCount}</span> of {totalRunsCount} sessions
        </div>
      </div>
    </div>
  );
};
