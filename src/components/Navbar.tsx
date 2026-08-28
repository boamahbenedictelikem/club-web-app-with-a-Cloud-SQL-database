import React from 'react';
import { Plus, Flame, Calculator, User, BarChart2, Users, Calendar } from 'lucide-react';
import { ClubMember } from '../types';

interface NavbarProps {
  currentMember: ClubMember;
  onOpenPostRun: () => void;
  onOpenProfile: () => void;
  onOpenPaceCalc: () => void;
  activeTab: 'runs' | 'stats' | 'members';
  setActiveTab: (tab: 'runs' | 'stats' | 'members') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentMember,
  onOpenPostRun,
  onOpenProfile,
  onOpenPaceCalc,
  activeTab,
  setActiveTab,
}) => {
  return (
    <header className="bg-white border-b-4 border-black sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div
            onClick={() => setActiveTab('runs')}
            className="w-10 h-10 bg-[#F97316] rounded-full border-2 border-black flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
          >
            <span className="font-black text-white italic text-xl">S</span>
          </div>

          <div onClick={() => setActiveTab('runs')} className="cursor-pointer">
            <h1 className="text-2xl font-black uppercase tracking-tighter leading-none flex items-center gap-1.5">
              STRIDE<span className="text-[#3B82F6]">CLOUD</span>
              <span className="text-[10px] bg-[#FACC15] text-black px-1.5 py-0.5 border border-black uppercase font-black">
                RC
              </span>
            </h1>
            <span className="text-[10px] font-bold tracking-[0.2em] text-gray-500 uppercase">
              Community Run Club
            </span>
          </div>
        </div>

        {/* Center Tabs */}
        <div className="flex items-center gap-1 bg-[#FFFCF0] p-1 border-2 border-black">
          <button
            onClick={() => setActiveTab('runs')}
            className={`px-3 py-1.5 text-xs font-black uppercase border transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'runs'
                ? 'bg-black text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                : 'border-transparent text-gray-700 hover:bg-white'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Runs</span>
          </button>

          <button
            onClick={() => setActiveTab('stats')}
            className={`px-3 py-1.5 text-xs font-black uppercase border transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'stats'
                ? 'bg-black text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                : 'border-transparent text-gray-700 hover:bg-white'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>Club Stats</span>
          </button>

          <button
            onClick={() => setActiveTab('members')}
            className={`px-3 py-1.5 text-xs font-black uppercase border transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'members'
                ? 'bg-black text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                : 'border-transparent text-gray-700 hover:bg-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Runners</span>
          </button>
        </div>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenPaceCalc}
            title="Open Pace Calculator"
            className="p-2 bg-white border-2 border-black font-black uppercase text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] brutal-btn hover:bg-yellow-100 cursor-pointer hidden sm:flex items-center gap-1.5"
          >
            <Calculator className="w-4 h-4 text-[#3B82F6]" />
            <span>Pace Calc</span>
          </button>

          <button
            onClick={onOpenPostRun}
            className="flex items-center gap-1.5 bg-[#F97316] text-white px-4 py-2 border-2 border-black font-black uppercase text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] brutal-btn hover:bg-orange-600 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Post a Run</span>
          </button>

          {/* User badge */}
          <button
            onClick={onOpenProfile}
            title="Switch or Edit Runner Profile"
            className="flex items-center gap-2 bg-[#FFFCF0] border-2 border-black p-1 pl-2.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] brutal-btn hover:bg-yellow-50 cursor-pointer"
          >
            <span className="font-bold text-xs uppercase hidden md:inline">
              {currentMember.name.split(' ')[0]}
            </span>
            <div
              className="w-7 h-7 rounded-full border-2 border-black font-black text-xs flex items-center justify-center text-black"
              style={{ backgroundColor: currentMember.avatarColor }}
            >
              {currentMember.initials}
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};
