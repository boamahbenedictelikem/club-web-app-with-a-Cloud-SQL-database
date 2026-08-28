import React from 'react';
import { MapPin, Calendar, Clock, Navigation, Check, Plus, MessageSquare, Flame } from 'lucide-react';
import { ClubRun, ClubMember, RunAttendee } from '../types';

interface RunCardProps {
  run: ClubRun;
  currentMember: ClubMember;
  onToggleRSVP: (run: ClubRun) => void;
  onSelectRun: (run: ClubRun) => void;
}

const THEME_HEADER_COLORS: Record<string, { bg: string; text: string }> = {
  orange: { bg: '#F97316', text: '#FFFFFF' },
  blue: { bg: '#3B82F6', text: '#FFFFFF' },
  green: { bg: '#22C55E', text: '#1A1A1A' },
  pink: { bg: '#EC4899', text: '#FFFFFF' },
  yellow: { bg: '#EAB308', text: '#1A1A1A' },
  purple: { bg: '#A855F7', text: '#FFFFFF' },
};

export const RunCard: React.FC<RunCardProps> = ({
  run,
  currentMember,
  onToggleRSVP,
  onSelectRun,
}) => {
  const isAttending = run.attendees.some((a) => a.userId === currentMember.id);
  const theme = THEME_HEADER_COLORS[run.colorTheme] || THEME_HEADER_COLORS.blue;
  const commentCount = run.comments ? run.comments.length : 0;

  return (
    <div
      id={`run-card-${run.id}`}
      className="bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between transition-all hover:-translate-y-1"
    >
      {/* Top Tag & Date Header */}
      <div
        className="p-4 border-b-4 border-black flex justify-between items-center"
        style={{ backgroundColor: theme.bg, color: theme.text }}
      >
        <div className="flex items-center gap-2">
          <span className="bg-black text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5 border border-white/20">
            {run.surface}
          </span>
          <span className="text-xs font-black uppercase tracking-wide">
            {run.date}
          </span>
        </div>

        <div className="flex items-center gap-1 font-mono font-black text-xs">
          <Clock className="w-3.5 h-3.5" />
          <span>{run.time}</span>
        </div>
      </div>

      {/* Main Card Content */}
      <div className="p-5 flex-grow flex flex-col justify-between">
        <div>
          {/* Distance and Pace badges */}
          <div className="flex items-baseline justify-between gap-2 mb-2">
            <h3
              onClick={() => onSelectRun(run)}
              className="text-2xl font-black uppercase italic tracking-tight leading-none hover:text-[#F97316] transition-colors cursor-pointer"
            >
              {run.title}
            </h3>
            <span className="text-3xl font-black font-mono tracking-tight text-[#1A1A1A] shrink-0">
              {run.distanceKm}KM
            </span>
          </div>

          <p className="text-xs font-bold text-gray-600 line-clamp-2 mb-4 leading-relaxed">
            {run.description}
          </p>

          {/* Location & Pacing Info */}
          <div className="space-y-2 bg-[#FFFCF0] border-2 border-black p-3 text-xs mb-4">
            <div className="flex items-center gap-2 text-gray-800">
              <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
              <span className="font-bold truncate">{run.location}</span>
            </div>

            <div className="flex items-center justify-between font-bold text-[11px] pt-2 border-t border-black/10">
              <span className="text-gray-600">Pace Target:</span>
              <span className="font-mono font-black text-black">{run.pace}</span>
            </div>

            {run.elevationGainM !== undefined && run.elevationGainM > 0 && (
              <div className="flex items-center justify-between font-bold text-[11px]">
                <span className="text-gray-600">Elevation:</span>
                <span className="font-mono text-black">+{run.elevationGainM}m</span>
              </div>
            )}
          </div>
        </div>

        {/* Host & Attendees Row */}
        <div>
          <div className="flex items-center justify-between mb-3 text-xs">
            <div className="flex items-center gap-2">
              <div
                className="w-6 h-6 rounded-full border border-black text-[10px] font-black flex items-center justify-center text-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                style={{ backgroundColor: run.hostAvatarColor }}
              >
                {run.hostName.slice(0, 2).toUpperCase()}
              </div>
              <span className="font-bold text-gray-700">Host: {run.hostName}</span>
            </div>

            <button
              onClick={() => onSelectRun(run)}
              className="flex items-center gap-1 text-[11px] font-black text-gray-600 hover:text-black cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{commentCount}</span>
            </button>
          </div>

          {/* Attendees preview */}
          <div className="flex items-center justify-between pt-3 border-t-2 border-black border-dashed">
            <div className="flex items-center -space-x-2 overflow-hidden">
              {run.attendees.slice(0, 5).map((att, i) => (
                <div
                  key={att.userId + i}
                  title={att.userName}
                  className="w-7 h-7 rounded-full border-2 border-black font-black text-[9px] flex items-center justify-center text-black"
                  style={{ backgroundColor: att.userAvatarColor }}
                >
                  {att.userName.slice(0, 2).toUpperCase()}
                </div>
              ))}
              {run.attendees.length > 5 && (
                <div className="w-7 h-7 rounded-full border-2 border-black bg-white font-black text-[9px] flex items-center justify-center text-black">
                  +{run.attendees.length - 5}
                </div>
              )}
            </div>

            <span className="text-[11px] font-black uppercase text-gray-700">
              {run.attendees.length} {run.attendees.length === 1 ? 'Runner' : 'Runners'} In
            </span>
          </div>
        </div>
      </div>

      {/* Card Action Button */}
      <div className="p-3 bg-gray-50 border-t-2 border-black flex gap-2">
        <button
          onClick={() => onSelectRun(run)}
          className="flex-1 py-2 px-3 bg-white text-black border-2 border-black font-black uppercase text-xs hover:bg-gray-100 cursor-pointer text-center"
        >
          View Details
        </button>

        <button
          onClick={() => onToggleRSVP(run)}
          className={`flex-1 py-2 px-3 border-2 border-black font-black uppercase text-xs brutal-btn flex items-center justify-center gap-1.5 cursor-pointer ${
            isAttending
              ? 'bg-[#22C55E] text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
              : 'bg-black text-white hover:bg-gray-800'
          }`}
        >
          {isAttending ? (
            <>
              <Check className="w-3.5 h-3.5 stroke-[3]" />
              <span>Attending</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>RSVP</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
