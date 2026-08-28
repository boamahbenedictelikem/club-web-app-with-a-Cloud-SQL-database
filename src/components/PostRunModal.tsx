import React, { useState } from 'react';
import { X, Calendar, Clock, MapPin, Navigation, Tag, Sparkles, Flag, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ClubMember, ClubRun, ColorTheme, PaceCategory, RunSurface } from '../types';
import { createClubRun } from '../lib/firebase';

interface PostRunModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentMember: ClubMember;
  onRunCreated?: (runId: string) => void;
}

const COLOR_OPTIONS: { id: ColorTheme; label: string; bg: string }[] = [
  { id: 'orange', label: 'Sunset Orange', bg: '#F97316' },
  { id: 'blue', label: 'Electric Blue', bg: '#3B82F6' },
  { id: 'green', label: 'Neon Green', bg: '#22C55E' },
  { id: 'pink', label: 'Hot Pink', bg: '#EC4899' },
  { id: 'yellow', label: 'Cyber Yellow', bg: '#EAB308' },
  { id: 'purple', label: 'Ultra Purple', bg: '#A855F7' },
];

const SURFACE_OPTIONS: RunSurface[] = ['Road', 'Trail', 'Track', 'Park / Gravel', 'Mixed'];

const PACE_OPTIONS: { category: PaceCategory; typical: string }[] = [
  { category: 'Casual & Social (6:30+ /km)', typical: '6:45 min/km' },
  { category: 'Moderate & Conversational (5:45 - 6:30 /km)', typical: '6:00 min/km' },
  { category: 'Steady Cruise (5:00 - 5:45 /km)', typical: '5:20 min/km' },
  { category: 'Tempo & Fast (4:15 - 5:00 /km)', typical: '4:40 min/km' },
  { category: 'All Paces Welcome', typical: 'Open Pace / Regroup' },
];

export const PostRunModal: React.FC<PostRunModalProps> = ({
  isOpen,
  onClose,
  currentMember,
  onRunCreated,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dateStr, setDateStr] = useState('Sat, Oct 19');
  const [isoDate, setIsoDate] = useState('2026-10-19');
  const [timeStr, setTimeStr] = useState('07:00 AM');
  const [distanceKm, setDistanceKm] = useState('8.5');
  const [selectedPaceIdx, setSelectedPaceIdx] = useState(1);
  const [customPace, setCustomPace] = useState('5:45 min/km');
  const [location, setLocation] = useState('');
  const [meetingPoint, setMeetingPoint] = useState('');
  const [surface, setSurface] = useState<RunSurface>('Road');
  const [elevationGain, setElevationGain] = useState('80');
  const [colorTheme, setColorTheme] = useState<ColorTheme>('orange');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleQuickPresetDate = (daysAhead: number, label: string) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    const monthName = d.toLocaleDateString('en-US', { month: 'short' });
    const dayNum = d.getDate();
    setDateStr(`${dayName}, ${monthName} ${dayNum}`);
    setIsoDate(d.toISOString().split('T')[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim()) {
      setError('Please fill in the run title and location.');
      return;
    }

    const dist = parseFloat(distanceKm);
    if (isNaN(dist) || dist <= 0) {
      setError('Please enter a valid distance in kilometers.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const newRunData: Omit<ClubRun, 'id' | 'createdAt'> = {
      title: title.trim(),
      description: description.trim() || 'Join the club for an energizing run! All pacing guidelines apply.',
      date: dateStr,
      isoDate: isoDate,
      time: timeStr,
      distanceKm: dist,
      pace: customPace.trim() || PACE_OPTIONS[selectedPaceIdx].typical,
      paceCategory: PACE_OPTIONS[selectedPaceIdx].category,
      location: location.trim(),
      meetingPoint: meetingPoint.trim() || 'At the main entrance / trailhead landmark.',
      surface: surface,
      elevationGainM: elevationGain ? parseInt(elevationGain) || 0 : 0,
      hostId: currentMember.id,
      hostName: currentMember.name,
      hostAvatarColor: currentMember.avatarColor,
      colorTheme: colorTheme,
      attendees: [
        {
          userId: currentMember.id,
          userName: currentMember.name,
          userAvatarColor: currentMember.avatarColor,
          joinedAt: Date.now(),
        },
      ],
      comments: [],
    };

    try {
      const runId = await createClubRun(newRunData);
      confetti({
        particleCount: 70,
        spread: 70,
        origin: { y: 0.5 },
        colors: ['#F97316', '#3B82F6', '#22C55E', '#FACC15', '#EC4899']
      });
      if (onRunCreated) onRunCreated(runId);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to post run. Please check your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div
        id="modal-post-run"
        className="bg-white border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] w-full max-w-2xl my-8 overflow-hidden text-[#1A1A1A]"
      >
        {/* Header */}
        <div className="bg-[#F97316] text-white px-6 py-4 border-b-4 border-black flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flag className="w-6 h-6 stroke-[2.5]" />
            <h2 className="text-2xl font-black uppercase italic tracking-tight">
              Post an Upcoming Run
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-black text-white border-2 border-white flex items-center justify-center font-black hover:bg-gray-800 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="bg-red-100 border-2 border-black p-3 font-bold text-xs text-red-900 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Host indicator */}
          <div className="bg-[#FFFCF0] border-2 border-black p-3 flex items-center justify-between text-xs">
            <span className="font-bold uppercase text-gray-600">Posting as Club Host:</span>
            <div className="flex items-center gap-2">
              <div
                className="w-5 h-5 rounded-full border border-black text-[9px] font-black flex items-center justify-center text-black"
                style={{ backgroundColor: currentMember.avatarColor }}
              >
                {currentMember.initials}
              </div>
              <span className="font-black text-black">{currentMember.name}</span>
            </div>
          </div>

          {/* Run Title */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider mb-1.5">
              Run Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Saturday Golden Hour Trail, Midweek 10K Tempo"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#FFFCF0] border-2 border-black p-3 font-bold text-sm text-black focus:outline-none focus:bg-white focus:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
            />
          </div>

          {/* Date & Time Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Date Display *</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Sat, Oct 19"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="w-full bg-[#FFFCF0] border-2 border-black p-2.5 font-bold text-sm text-black focus:outline-none focus:bg-white"
              />
              <div className="flex gap-1.5 mt-1.5">
                <button
                  type="button"
                  onClick={() => handleQuickPresetDate(1, 'Tomorrow')}
                  className="px-2 py-0.5 bg-gray-100 border border-black text-[9px] font-black uppercase hover:bg-yellow-200 cursor-pointer"
                >
                  Tomorrow
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPresetDate(2, 'This Weekend')}
                  className="px-2 py-0.5 bg-gray-100 border border-black text-[9px] font-black uppercase hover:bg-yellow-200 cursor-pointer"
                >
                  This Sat
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPresetDate(3, 'Sunday')}
                  className="px-2 py-0.5 bg-gray-100 border border-black text-[9px] font-black uppercase hover:bg-yellow-200 cursor-pointer"
                >
                  This Sun
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#3B82F6]" />
                <span>Start Time *</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 06:30 AM, 07:00 PM"
                value={timeStr}
                onChange={(e) => setTimeStr(e.target.value)}
                className="w-full bg-[#FFFCF0] border-2 border-black p-2.5 font-mono font-bold text-sm text-black focus:outline-none focus:bg-white"
              />
              <div className="flex gap-1.5 mt-1.5">
                {['06:30 AM', '07:00 AM', '08:00 AM', '06:30 PM'].map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setTimeStr(t)}
                    className="px-1.5 py-0.5 bg-gray-100 border border-black text-[9px] font-black uppercase hover:bg-yellow-200 cursor-pointer"
                  >
                    {t.replace(' ', '')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Distance & Pace */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider mb-1.5">
                Distance (KM) *
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="100"
                  required
                  placeholder="8.5"
                  value={distanceKm}
                  onChange={(e) => setDistanceKm(e.target.value)}
                  className="w-full bg-[#FFFCF0] border-2 border-black p-2.5 font-mono font-black text-base text-black focus:outline-none focus:bg-white"
                />
                <span className="absolute right-3 top-3 font-black text-xs text-gray-500">KM</span>
              </div>
              <div className="flex gap-1.5 mt-1.5">
                {['5.0', '8.0', '10.0', '15.0', '21.1'].map((d) => (
                  <button
                    type="button"
                    key={d}
                    onClick={() => setDistanceKm(d)}
                    className="px-1.5 py-0.5 bg-gray-100 border border-black text-[9px] font-black uppercase hover:bg-yellow-200 cursor-pointer"
                  >
                    {d}k
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider mb-1.5">
                Pace Target / Guidance
              </label>
              <select
                value={selectedPaceIdx}
                onChange={(e) => {
                  const idx = parseInt(e.target.value);
                  setSelectedPaceIdx(idx);
                  setCustomPace(PACE_OPTIONS[idx].typical);
                }}
                className="w-full bg-[#FFFCF0] border-2 border-black p-2.5 font-bold text-xs text-black focus:outline-none focus:bg-white"
              >
                {PACE_OPTIONS.map((p, idx) => (
                  <option key={p.category} value={idx}>
                    {p.category}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Pace display (e.g. 5:30 min/km)"
                value={customPace}
                onChange={(e) => setCustomPace(e.target.value)}
                className="w-full mt-1.5 bg-[#FFFCF0] border border-black px-2 py-1 font-mono text-xs text-black"
              />
            </div>
          </div>

          {/* Location & Meeting Point */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-red-500" />
                <span>Location / Neighborhood *</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Pacific Heights, Mission Plaza"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-[#FFFCF0] border-2 border-black p-2.5 font-bold text-sm text-black focus:outline-none focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Navigation className="w-3.5 h-3.5 text-blue-500" />
                <span>Exact Meeting Point</span>
              </label>
              <input
                type="text"
                placeholder="e.g. North Kiosk entrance, by the fountain"
                value={meetingPoint}
                onChange={(e) => setMeetingPoint(e.target.value)}
                className="w-full bg-[#FFFCF0] border-2 border-black p-2.5 font-bold text-sm text-black focus:outline-none focus:bg-white"
              />
            </div>
          </div>

          {/* Surface & Elevation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider mb-1.5">
                Surface Type
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SURFACE_OPTIONS.map((surf) => (
                  <button
                    type="button"
                    key={surf}
                    onClick={() => setSurface(surf)}
                    className={`px-2.5 py-1 text-xs font-black uppercase border-2 border-black transition-all cursor-pointer ${
                      surface === surf
                        ? 'bg-black text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                        : 'bg-white text-black hover:bg-gray-100'
                    }`}
                  >
                    {surf}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider mb-1.5">
                Elevation Gain (Meters)
              </label>
              <input
                type="number"
                min="0"
                max="3000"
                placeholder="e.g. 150"
                value={elevationGain}
                onChange={(e) => setElevationGain(e.target.value)}
                className="w-full bg-[#FFFCF0] border-2 border-black p-2.5 font-mono text-sm text-black focus:outline-none focus:bg-white"
              />
            </div>
          </div>

          {/* Card Color Theme */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#F97316]" />
              <span>Card Accent Theme</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setColorTheme(opt.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 border-2 border-black font-black uppercase text-xs transition-transform cursor-pointer ${
                    colorTheme === opt.id
                      ? 'scale-105 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: opt.bg, color: opt.id === 'yellow' ? '#000' : '#fff' }}
                >
                  <span className="w-2.5 h-2.5 rounded-full border border-black bg-white" />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider mb-1.5">
              Route Details & Runner Notes
            </label>
            <textarea
              rows={3}
              placeholder="Give details about water stops, coffee afterward, gear recommendations, regrouping points..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[#FFFCF0] border-2 border-black p-3 font-medium text-xs text-black focus:outline-none focus:bg-white"
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t-2 border-black border-dashed">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border-2 border-black bg-white text-black font-black uppercase text-xs brutal-btn hover:bg-gray-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-7 py-2.5 border-2 border-black bg-[#3B82F6] text-white font-black uppercase text-xs shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] brutal-btn hover:bg-blue-600 disabled:opacity-50 flex items-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <span>Publishing Run...</span>
              ) : (
                <>
                  <Flag className="w-4 h-4" />
                  <span>Publish Run</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
