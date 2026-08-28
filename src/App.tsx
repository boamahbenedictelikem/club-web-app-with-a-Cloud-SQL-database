import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  MapPin, 
  Calendar, 
  Clock, 
  Flame, 
  Trophy, 
  ArrowLeft, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ClubRun, ClubMember, SquadGoal, FilterState, RunAttendee } from './types';
import { 
  seedDatabaseIfEmpty, 
  subscribeRuns, 
  subscribeMembers, 
  subscribeSquadGoal, 
  toggleRunRSVP, 
  initAuth 
} from './lib/firebase';
import { INITIAL_MEMBERS, INITIAL_RUNS, INITIAL_SQUAD_GOAL } from './lib/initialData';
import { Navbar } from './components/Navbar';
import { SquadChallengeCard } from './components/SquadChallengeCard';
import { LeaderboardCard } from './components/LeaderboardCard';
import { RunCard } from './components/RunCard';
import { PostRunModal } from './components/PostRunModal';
import { RunDetailsModal } from './components/RunDetailsModal';
import { FilterBar } from './components/FilterBar';
import { PaceCalculatorModal } from './components/PaceCalculatorModal';
import { MemberProfileModal } from './components/MemberProfileModal';
import { StatsView } from './components/StatsView';
import { MembersView } from './components/MembersView';

export default function App() {
  const [runs, setRuns] = useState<ClubRun[]>(INITIAL_RUNS);
  const [members, setMembers] = useState<ClubMember[]>(INITIAL_MEMBERS);
  const [squadGoal, setSquadGoal] = useState<SquadGoal>(INITIAL_SQUAD_GOAL);
  const [currentMember, setCurrentMember] = useState<ClubMember>(INITIAL_MEMBERS[0]);
  const [activeTab, setActiveTab] = useState<'runs' | 'stats' | 'members'>('runs');

  // Modals state
  const [isPostRunOpen, setIsPostRunOpen] = useState(false);
  const [selectedRun, setSelectedRun] = useState<ClubRun | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isPaceCalcOpen, setIsPaceCalcOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Filter state
  const [filter, setFilter] = useState<FilterState>({
    searchQuery: '',
    distanceRange: 'all',
    surface: 'all',
    pace: 'all',
    timeframe: 'all',
  });

  // Initialize Firebase and subscribe to collections
  useEffect(() => {
    initAuth((user) => {
      console.log('Firebase auth initialized');
    });

    seedDatabaseIfEmpty();

    const unsubRuns = subscribeRuns((data) => {
      setRuns(data);
    });

    const unsubMembers = subscribeMembers((data) => {
      setMembers(data);
      // Keep current member updated if exists in list
      setCurrentMember((prev) => {
        const found = data.find((m) => m.id === prev.id);
        return found || prev;
      });
    });

    const unsubGoal = subscribeSquadGoal((data) => {
      setSquadGoal(data);
    });

    return () => {
      unsubRuns();
      unsubMembers();
      unsubGoal();
    };
  }, []);

  // Filtered runs
  const filteredRuns = useMemo(() => {
    return runs.filter((run) => {
      // Search query
      if (filter.searchQuery) {
        const q = filter.searchQuery.toLowerCase();
        const matchesTitle = run.title.toLowerCase().includes(q);
        const matchesLoc = run.location.toLowerCase().includes(q);
        const matchesHost = run.hostName.toLowerCase().includes(q);
        const matchesSurface = run.surface.toLowerCase().includes(q);
        if (!matchesTitle && !matchesLoc && !matchesHost && !matchesSurface) {
          return false;
        }
      }

      // Distance filter
      if (filter.distanceRange === 'under5' && run.distanceKm >= 5) return false;
      if (filter.distanceRange === '5to10' && (run.distanceKm < 5 || run.distanceKm > 10)) return false;
      if (filter.distanceRange === '10to15' && (run.distanceKm < 10 || run.distanceKm > 15)) return false;
      if (filter.distanceRange === '15plus' && run.distanceKm < 15) return false;

      // Surface filter
      if (filter.surface !== 'all' && run.surface !== filter.surface) return false;

      return true;
    });
  }, [runs, filter]);

  // Handle RSVP Toggle
  const handleToggleRSVP = async (run: ClubRun) => {
    const attendee: RunAttendee = {
      userId: currentMember.id,
      userName: currentMember.name,
      userAvatarColor: currentMember.avatarColor,
      joinedAt: Date.now(),
    };

    // Optimistic UI update
    const isAttending = run.attendees.some((a) => a.userId === currentMember.id);
    const updatedAttendees = isAttending
      ? run.attendees.filter((a) => a.userId !== currentMember.id)
      : [...run.attendees, attendee];

    const updatedRun = { ...run, attendees: updatedAttendees };

    setRuns((prev) => prev.map((r) => (r.id === run.id ? updatedRun : r)));
    if (selectedRun && selectedRun.id === run.id) {
      setSelectedRun(updatedRun);
    }

    try {
      await toggleRunRSVP(run, attendee);
    } catch (err) {
      console.error('RSVP toggle sync error:', err);
    }
  };

  const handleOpenRunDetails = (run: ClubRun) => {
    setSelectedRun(run);
    setIsDetailsOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FFFCF0] text-[#1A1A1A] flex flex-col font-sans selection:bg-[#F97316] selection:text-white">
      {/* Top Navigation */}
      <Navbar
        currentMember={currentMember}
        onOpenPostRun={() => setIsPostRunOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenPaceCalc={() => setIsPaceCalcOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content Area */}
      <div className="flex-grow w-full max-w-7xl mx-auto p-4 sm:p-8">
        {activeTab === 'runs' && (
          <div className="grid grid-cols-12 gap-8">
            {/* Left Sidebar: Active Challenge & Leaderboard */}
            <aside className="col-span-12 lg:col-span-4 flex flex-col gap-6">
              <SquadChallengeCard
                squadGoal={squadGoal}
                currentMember={currentMember}
              />

              <LeaderboardCard
                members={members}
                currentMember={currentMember}
                onSelectMember={(m) => setCurrentMember(m)}
              />
            </aside>

            {/* Main Center Area: Join The Pack & Run Cards */}
            <main className="col-span-12 lg:col-span-8 flex flex-col">
              {/* Header Title + Actions */}
              <div className="flex flex-wrap justify-between items-end gap-4 mb-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F97316] block">
                    Upcoming Group Sessions
                  </span>
                  <h2 className="text-4xl sm:text-5xl font-black uppercase italic tracking-tighter leading-none">
                    Join the Pack
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsPostRunOpen(true)}
                    className="flex items-center gap-1.5 bg-[#3B82F6] text-white px-4 py-2 border-2 border-black font-black uppercase text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] brutal-btn hover:bg-blue-600 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 stroke-[3]" />
                    <span>Post a Run</span>
                  </button>
                </div>
              </div>

              {/* Filter & Search Bar */}
              <FilterBar
                filter={filter}
                setFilter={setFilter}
                totalRunsCount={runs.length}
                filteredRunsCount={filteredRuns.length}
              />

              {/* Run Cards Grid */}
              {filteredRuns.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-grow">
                  {filteredRuns.map((run) => (
                    <RunCard
                      key={run.id}
                      run={run}
                      currentMember={currentMember}
                      onToggleRSVP={handleToggleRSVP}
                      onSelectRun={handleOpenRunDetails}
                    />
                  ))}
                </div>
              ) : (
                <div className="bg-white border-4 border-black p-12 text-center shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] my-6">
                  <div className="w-16 h-16 bg-yellow-100 rounded-full border-2 border-black flex items-center justify-center mx-auto mb-4 text-2xl">
                    🏃
                  </div>
                  <h3 className="text-2xl font-black uppercase mb-2">No Upcoming Runs Found</h3>
                  <p className="text-sm font-bold text-gray-600 max-w-md mx-auto mb-6">
                    No runs match your current search or distance filter. Be the pacemaker and post the first run for this week!
                  </p>
                  <button
                    onClick={() => setIsPostRunOpen(true)}
                    className="bg-[#F97316] text-white px-6 py-3 border-2 border-black font-black uppercase text-xs shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] brutal-btn hover:bg-orange-600 cursor-pointer"
                  >
                    + Post an Upcoming Run
                  </button>
                </div>
              )}
            </main>
          </div>
        )}

        {activeTab === 'stats' && (
          <StatsView
            runs={runs}
            members={members}
            squadGoal={squadGoal}
          />
        )}

        {activeTab === 'members' && (
          <MembersView
            members={members}
            currentMember={currentMember}
            onSelectMember={(m) => setCurrentMember(m)}
            onOpenProfileModal={() => setIsProfileOpen(true)}
          />
        )}
      </div>

      {/* Footer */}
      <footer className="px-6 sm:px-8 py-3.5 bg-black text-white flex flex-wrap justify-between items-center gap-4 mt-auto border-t-4 border-black">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] font-bold tracking-[0.2em] uppercase">
            Connected to Stride_DB_Main (Firestore Cloud Instance)
          </span>
        </div>

        <div className="flex flex-wrap gap-6 text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400">
          <span className="text-white">© 2026 StrideCloud RC</span>
          <button onClick={() => setIsPaceCalcOpen(true)} className="hover:text-white uppercase cursor-pointer">
            Pace Tools
          </button>
          <button onClick={() => setIsProfileOpen(true)} className="hover:text-white uppercase cursor-pointer">
            Member Hub
          </button>
        </div>
      </footer>

      {/* Modals */}
      <PostRunModal
        isOpen={isPostRunOpen}
        onClose={() => setIsPostRunOpen(false)}
        currentMember={currentMember}
        onRunCreated={(runId) => {
          // Callback handler
        }}
      />

      <RunDetailsModal
        run={selectedRun}
        isOpen={isDetailsOpen}
        onClose={() => {
          setIsDetailsOpen(false);
          setSelectedRun(null);
        }}
        currentMember={currentMember}
        onToggleRSVP={handleToggleRSVP}
        onRunDeleted={(runId) => {
          setRuns((prev) => prev.filter((r) => r.id !== runId));
        }}
      />

      <PaceCalculatorModal
        isOpen={isPaceCalcOpen}
        onClose={() => setIsPaceCalcOpen(false)}
      />

      <MemberProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        currentMember={currentMember}
        members={members}
        onSelectMember={(m) => setCurrentMember(m)}
      />
    </div>
  );
}
