import React from 'react';
import { Trophy, TrendingUp, Flame, MapPin, Calendar, Users, Award } from 'lucide-react';
import { ClubRun, ClubMember, SquadGoal } from '../types';

interface StatsViewProps {
  runs: ClubRun[];
  members: ClubMember[];
  squadGoal: SquadGoal;
}

export const StatsView: React.FC<StatsViewProps> = ({
  runs,
  members,
  squadGoal,
}) => {
  const totalClubKmLogged = members.reduce((acc, m) => acc + m.totalKm, 0);
  const totalClubRunsHeld = runs.length;
  const totalRsvps = runs.reduce((acc, r) => acc + r.attendees.length, 0);
  const averageRunDistance = runs.length > 0
    ? (runs.reduce((acc, r) => acc + r.distanceKm, 0) / runs.length).toFixed(1)
    : '0';

  const sortedMembers = [...members].sort((a, b) => b.totalKm - a.totalKm);

  return (
    <div id="stats-view" className="space-y-8 animate-fadeIn">
      {/* Top Banner */}
      <div className="bg-[#22C55E] p-8 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-[#1A1A1A]">
        <span className="bg-black text-white text-xs px-3 py-1 uppercase font-bold tracking-widest inline-block mb-3">
          Season Analytics & Performance
        </span>
        <h2 className="text-4xl sm:text-5xl font-black uppercase italic tracking-tight leading-tight">
          Club Mileage & Community Pulse
        </h2>
        <p className="font-bold text-sm sm:text-base mt-2 max-w-2xl">
          Real-time metrics aggregated across all group sessions, member personal mileage logs, and upcoming pack schedules.
        </p>

        {/* 4 Stat Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
          <div className="bg-white p-4 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <span className="text-[10px] font-black uppercase text-gray-500 block">Total Squad KM</span>
            <span className="text-3xl font-black font-mono text-[#F97316]">{totalClubKmLogged.toFixed(0)}</span>
          </div>

          <div className="bg-white p-4 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <span className="text-[10px] font-black uppercase text-gray-500 block">Scheduled Runs</span>
            <span className="text-3xl font-black font-mono text-[#3B82F6]">{totalClubRunsHeld}</span>
          </div>

          <div className="bg-white p-4 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <span className="text-[10px] font-black uppercase text-gray-500 block">Pack RSVPs</span>
            <span className="text-3xl font-black font-mono text-green-600">{totalRsvps}</span>
          </div>

          <div className="bg-white p-4 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <span className="text-[10px] font-black uppercase text-gray-500 block">Avg Distance</span>
            <span className="text-3xl font-black font-mono text-purple-600">{averageRunDistance}k</span>
          </div>
        </div>
      </div>

      {/* Surface Distribution and Squad Monthly Goal Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Squad Goal Details */}
        <div className="bg-white p-6 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <h3 className="text-xl font-black uppercase mb-4 border-b-2 border-black pb-2 flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#F97316]" />
            <span>Monthly Target Tracking</span>
          </h3>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-black uppercase mb-1">
                <span>{squadGoal.month} Goal Progress</span>
                <span>{((squadGoal.currentKm / squadGoal.targetKm) * 100).toFixed(0)}%</span>
              </div>
              <div className="h-6 w-full bg-gray-100 border-2 border-black p-0.5">
                <div
                  className="h-full bg-[#FACC15] border-r-2 border-black"
                  style={{ width: `${Math.min(100, (squadGoal.currentKm / squadGoal.targetKm) * 100)}%` }}
                />
              </div>
            </div>

            <div className="bg-[#FFFCF0] p-4 border-2 border-black text-xs space-y-2">
              <div className="flex justify-between font-bold">
                <span className="text-gray-600">Goal Target:</span>
                <span className="font-mono font-black">{squadGoal.targetKm} KM</span>
              </div>
              <div className="flex justify-between font-bold">
                <span className="text-gray-600">Current Club Total:</span>
                <span className="font-mono font-black text-[#F97316]">{squadGoal.currentKm.toFixed(1)} KM</span>
              </div>
              <div className="flex justify-between font-bold">
                <span className="text-gray-600">Distance Remaining:</span>
                <span className="font-mono font-black text-green-700">
                  {Math.max(0, squadGoal.targetKm - squadGoal.currentKm).toFixed(1)} KM
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Mileage Performers */}
        <div className="bg-white p-6 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <h3 className="text-xl font-black uppercase mb-4 border-b-2 border-black pb-2 flex items-center gap-2">
            <Award className="w-5 h-5 text-[#3B82F6]" />
            <span>All-Time Mileage Hall</span>
          </h3>

          <div className="space-y-3">
            {sortedMembers.map((member, index) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-2.5 bg-[#FFFCF0] border-2 border-black"
              >
                <div className="flex items-center gap-3">
                  <span className="font-black text-sm w-4 text-center">#{index + 1}</span>
                  <div
                    className="w-8 h-8 rounded-full border-2 border-black font-black text-xs flex items-center justify-center text-black"
                    style={{ backgroundColor: member.avatarColor }}
                  >
                    {member.initials}
                  </div>
                  <div>
                    <span className="font-bold text-sm block">{member.name}</span>
                    <span className="text-[10px] text-gray-500 font-medium">{member.favoriteSurface} runner</span>
                  </div>
                </div>

                <div className="text-right font-mono font-black text-sm text-[#F97316]">
                  {member.totalKm.toFixed(0)} KM
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
