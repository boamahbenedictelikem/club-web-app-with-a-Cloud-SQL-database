import React, { useState } from 'react';
import { X, User, Flame, Award, MapPin, Check, Save } from 'lucide-react';
import { ClubMember, RunSurface } from '../types';
import { saveMemberProfile } from '../lib/firebase';
import confetti from 'canvas-confetti';

interface MemberProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentMember: ClubMember;
  members: ClubMember[];
  onSelectMember: (m: ClubMember) => void;
}

const AVATAR_COLORS = [
  '#F97316', // Orange
  '#3B82F6', // Blue
  '#22C55E', // Green
  '#EC4899', // Pink
  '#EAB308', // Yellow
  '#A855F7', // Purple
  '#06B6D4', // Cyan
  '#EF4444', // Red
];

export const MemberProfileModal: React.FC<MemberProfileModalProps> = ({
  isOpen,
  onClose,
  currentMember,
  members,
  onSelectMember,
}) => {
  const [name, setName] = useState(currentMember.name);
  const [avatarColor, setAvatarColor] = useState(currentMember.avatarColor);
  const [paceGroup, setPaceGroup] = useState(currentMember.paceGroup);
  const [favoriteSurface, setFavoriteSurface] = useState<RunSurface>(currentMember.favoriteSurface);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const initials = name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'RC';

    const updated: ClubMember = {
      ...currentMember,
      name,
      avatarColor,
      initials,
      paceGroup,
      favoriteSurface,
    };

    try {
      await saveMemberProfile(updated);
      onSelectMember(updated);
      confetti({
        particleCount: 40,
        spread: 50,
        origin: { y: 0.6 },
      });
      setSavedSuccess(true);
      setTimeout(() => {
        setSavedSuccess(false);
        onClose();
      }, 1000);
    } catch (err) {
      console.error('Error updating member:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto">
      <div
        id="modal-member-profile"
        className="bg-[#FFFCF0] border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] w-full max-w-xl my-8 overflow-hidden text-[#1A1A1A]"
      >
        {/* Header */}
        <div className="p-5 bg-black text-white flex justify-between items-center">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-[#F97316]" />
            <h2 className="text-xl font-black uppercase italic tracking-wider">
              Runner Profile & Switcher
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-white text-black border-2 border-white flex items-center justify-center font-black hover:bg-yellow-400 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Active Runner Switcher */}
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-gray-500 block mb-2">
              Select Active Member Identity
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {members.map((m) => {
                const isActive = m.id === currentMember.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      onSelectMember(m);
                      setName(m.name);
                      setAvatarColor(m.avatarColor);
                      setPaceGroup(m.paceGroup);
                      setFavoriteSurface(m.favoriteSurface);
                    }}
                    className={`flex items-center gap-2 p-2 border-2 border-black text-left transition-all ${
                      isActive
                        ? 'bg-yellow-200 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] font-black'
                        : 'bg-white hover:bg-gray-100'
                    }`}
                  >
                    <div
                      className="w-7 h-7 rounded-full border border-black flex items-center justify-center font-black text-xs text-black shrink-0"
                      style={{ backgroundColor: m.avatarColor }}
                    >
                      {m.initials}
                    </div>
                    <div className="truncate">
                      <span className="text-xs block truncate">{m.name}</span>
                      <span className="text-[9px] text-gray-500 font-mono block">{m.totalKm} KM</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Edit Form */}
          <form onSubmit={handleSave} className="space-y-4 pt-4 border-t-2 border-black border-dashed">
            <h3 className="text-xs font-black uppercase tracking-widest text-[#F97316]">
              Edit Profile Details
            </h3>

            {/* Name */}
            <div>
              <label className="block text-xs font-black uppercase mb-1">Full Name / Nickname</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white border-2 border-black p-2.5 font-bold text-sm text-black focus:outline-none focus:bg-yellow-50"
                required
              />
            </div>

            {/* Avatar Color Picker */}
            <div>
              <label className="block text-xs font-black uppercase mb-1.5">Runner Tag Color</label>
              <div className="flex flex-wrap gap-2">
                {AVATAR_COLORS.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setAvatarColor(c)}
                    className={`w-9 h-9 border-2 border-black rounded-full flex items-center justify-center cursor-pointer transition-transform ${
                      avatarColor === c ? 'scale-115 ring-2 ring-black' : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: c }}
                  >
                    {avatarColor === c && <Check className="w-4 h-4 text-black stroke-[3]" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Pace Group */}
            <div>
              <label className="block text-xs font-black uppercase mb-1">Target Pace & Bio</label>
              <input
                type="text"
                value={paceGroup}
                onChange={(e) => setPaceGroup(e.target.value)}
                className="w-full bg-white border-2 border-black p-2.5 font-bold text-sm text-black focus:outline-none focus:bg-yellow-50"
                placeholder="e.g. Sub-20 5K / Marathon Pacer"
              />
            </div>

            {/* Favorite Surface */}
            <div>
              <label className="block text-xs font-black uppercase mb-1">Favorite Terrain</label>
              <select
                value={favoriteSurface}
                onChange={(e) => setFavoriteSurface(e.target.value as RunSurface)}
                className="w-full bg-white border-2 border-black p-2.5 font-bold text-xs uppercase text-black focus:outline-none focus:bg-yellow-50"
              >
                <option value="Road">Road</option>
                <option value="Trail">Trail</option>
                <option value="Track">Track</option>
                <option value="Mixed">Mixed</option>
                <option value="Park / Gravel">Park / Gravel</option>
              </select>
            </div>

            {/* Lifetime Stats */}
            <div className="grid grid-cols-3 gap-2 bg-white border-2 border-black p-3 text-center">
              <div className="border-r-2 border-black">
                <span className="text-[10px] uppercase font-bold text-gray-500 block">Total KM</span>
                <span className="text-xl font-black font-mono">{currentMember.totalKm.toFixed(1)}</span>
              </div>
              <div className="border-r-2 border-black">
                <span className="text-[10px] uppercase font-bold text-gray-500 block">Runs Logged</span>
                <span className="text-xl font-black font-mono">{currentMember.runsCount}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block">Active Streak</span>
                <span className="text-xl font-black font-mono">{currentMember.streakWeeks} Wks</span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 bg-white text-black border-2 border-black font-black uppercase text-xs brutal-btn hover:bg-gray-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-2.5 bg-[#F97316] text-white border-2 border-black font-black uppercase text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] brutal-btn hover:bg-orange-600 cursor-pointer flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>{savedSuccess ? 'Saved ✓' : isSaving ? 'Saving...' : 'Save Profile'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
