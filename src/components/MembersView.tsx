import React from 'react';
import { Users, Plus, Flame, Trophy, MapPin, Zap } from 'lucide-react';
import { ClubMember } from '../types';

interface MembersViewProps {
  members: ClubMember[];
  currentMember: ClubMember;
  onSelectMember: (member: ClubMember) => void;
  onOpenProfileModal: () => void;
}

export const MembersView: React.FC<MembersViewProps> = ({
  members,
  currentMember,
  onSelectMember,
  onOpenProfileModal,
}) => {
  return (
    <div id="members-view" className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-[#3B82F6] text-white p-8 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="bg-black text-white text-xs px-3 py-1 uppercase font-bold tracking-widest inline-block mb-3">
            StrideCloud Community Roster
          </span>
          <h2 className="text-4xl sm:text-5xl font-black uppercase italic tracking-tight leading-tight">
            Club Runners & Pacemakers
          </h2>
          <p className="font-bold text-sm sm:text-base mt-2 opacity-90">
            Meet the pacers, trail enthusiasts, road warriors, and social runners pushing the squad forward.
          </p>
        </div>

        <button
          onClick={onOpenProfileModal}
          className="bg-white text-black px-6 py-3 border-2 border-black font-black uppercase text-sm shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] brutal-btn hover:bg-yellow-100 flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>+ Join / Add Runner Profile</span>
        </button>
      </div>

      {/* Grid of Member Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {members.map((member) => {
          const isCurrent = member.id === currentMember.id;
          return (
            <div
              key={member.id}
              className={`bg-white border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between transition-transform hover:-translate-y-1 ${
                isCurrent ? 'ring-4 ring-[#F97316]' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="w-14 h-14 rounded-full border-3 border-black font-black text-lg flex items-center justify-center text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                    style={{ backgroundColor: member.avatarColor }}
                  >
                    {member.initials}
                  </div>

                  {isCurrent ? (
                    <span className="bg-[#F97316] text-white text-[10px] font-black uppercase px-2.5 py-1">
                      Active You
                    </span>
                  ) : (
                    <button
                      onClick={() => onSelectMember(member)}
                      className="bg-black text-white text-[10px] font-black uppercase px-3 py-1 border border-black brutal-btn hover:bg-gray-800 cursor-pointer"
                    >
                      Switch Profile
                    </button>
                  )}
                </div>

                <h3 className="text-2xl font-black uppercase leading-tight mb-1">
                  {member.name}
                </h3>
                <p className="text-xs font-bold text-gray-600 mb-3">
                  ⚡ {member.paceGroup}
                </p>

                <div className="bg-[#FFFCF0] p-3 border-2 border-black space-y-1 text-xs">
                  <div className="flex justify-between font-bold">
                    <span className="text-gray-500">Surface Preference:</span>
                    <span>{member.favoriteSurface || 'Road & Trail'}</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span className="text-gray-500">Weekly Streak:</span>
                    <span className="text-green-700">🔥 {member.streakWeeks} weeks</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t-2 border-black border-dashed text-center">
                <div className="bg-gray-50 p-2 border border-black">
                  <span className="text-[9px] font-bold uppercase text-gray-500 block">Total KM</span>
                  <span className="text-lg font-black font-mono text-[#F97316]">{member.totalKm.toFixed(0)}</span>
                </div>
                <div className="bg-gray-50 p-2 border border-black">
                  <span className="text-[9px] font-bold uppercase text-gray-500 block">Group Runs</span>
                  <span className="text-lg font-black font-mono">{member.runsCount}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
