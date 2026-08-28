import React from 'react';
import { Trophy, Medal, Flame } from 'lucide-react';
import { ClubMember } from '../types';

interface LeaderboardCardProps {
  members: ClubMember[];
  currentMember: ClubMember;
  onSelectMember: (member: ClubMember) => void;
}

export const LeaderboardCard: React.FC<LeaderboardCardProps> = ({
  members,
  currentMember,
  onSelectMember,
}) => {
  // Sort descending by KM
  const sortedMembers = [...members].sort((a, b) => b.totalKm - a.totalKm);

  return (
    <div
      id="club-leaderboard-card"
      className="bg-white p-6 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between border-b-2 border-black pb-3 mb-5">
          <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#F97316]" />
            <span>Leaderboard</span>
          </h3>
          <span className="text-[10px] font-black uppercase tracking-widest bg-gray-100 px-2 py-0.5 border border-black">
            Oct 2026
          </span>
        </div>

        <div className="space-y-3.5">
          {sortedMembers.slice(0, 5).map((member, index) => {
            const isCurrentUser = member.id === currentMember.id;
            const rank = index + 1;

            return (
              <div
                key={member.id}
                onClick={() => onSelectMember(member)}
                title={`Switch active runner to ${member.name}`}
                className={`flex items-center justify-between p-2 rounded-none border-2 transition-all cursor-pointer ${
                  isCurrentUser
                    ? 'border-black bg-yellow-50 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                    : 'border-transparent hover:border-black hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Rank badge with avatar color */}
                  <div
                    className="w-8 h-8 rounded-full border-2 border-black font-black flex items-center justify-center text-xs text-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                    style={{ backgroundColor: member.avatarColor }}
                  >
                    {rank}
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-sm leading-tight text-[#1A1A1A]">
                        {member.name}
                      </span>
                      {isCurrentUser && (
                        <span className="bg-black text-white text-[9px] font-black px-1.5 py-0.2 uppercase">
                          YOU
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-gray-500 font-medium block">
                      {member.paceGroup || `${member.runsCount} runs`}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`font-mono font-black text-sm block ${
                      rank === 1
                        ? 'text-[#F97316]'
                        : rank === 2
                        ? 'text-[#3B82F6]'
                        : 'text-[#1A1A1A]'
                    }`}
                  >
                    {member.totalKm.toFixed(0)} KM
                  </span>
                  <span className="text-[10px] font-bold text-gray-400">
                    {member.streakWeeks > 0 ? `🔥 ${member.streakWeeks}w streak` : `${member.runsCount} runs`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-5 pt-3 border-t-2 border-black border-dashed flex justify-between items-center text-[11px] font-bold text-gray-500">
        <span>Click runner to switch profile</span>
        <span className="font-black text-black">Total: {members.length} Runners</span>
      </div>
    </div>
  );
};
