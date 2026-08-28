import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Calendar, 
  Clock, 
  Users, 
  MessageSquare, 
  Send, 
  Navigation, 
  Check, 
  Plus, 
  Trash2, 
  Share2,
  Mountain
} from 'lucide-react';
import { ClubRun, ClubMember, RunAttendee, RunComment } from '../types';
import { addCommentToRun, deleteClubRun, toggleRunRSVP } from '../lib/firebase';

interface RunDetailsModalProps {
  run: ClubRun | null;
  isOpen: boolean;
  onClose: () => void;
  currentMember: ClubMember;
  onToggleRSVP: (run: ClubRun) => void;
  onRunDeleted?: (runId: string) => void;
}

export const RunDetailsModal: React.FC<RunDetailsModalProps> = ({
  run,
  isOpen,
  onClose,
  currentMember,
  onToggleRSVP,
  onRunDeleted,
}) => {
  const [commentText, setCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen || !run) return null;

  const isAttending = run.attendees.some((a) => a.userId === currentMember.id);
  const isHost = run.hostId === currentMember.id;
  const comments = run.comments || [];

  const handleSendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setIsSubmittingComment(true);
    const newComment: RunComment = {
      id: `comment-${Date.now()}`,
      userId: currentMember.id,
      userName: currentMember.name,
      userAvatarColor: currentMember.avatarColor,
      text: commentText.trim(),
      timestamp: Date.now(),
    };

    try {
      await addCommentToRun(run.id, comments, newComment);
      setCommentText('');
    } catch (err) {
      console.error('Failed to post comment:', err);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDeleteRun = async () => {
    if (!window.confirm('Are you sure you want to cancel and delete this run from the schedule?')) {
      return;
    }
    setIsDeleting(true);
    try {
      await deleteClubRun(run.id);
      if (onRunDeleted) onRunDeleted(run.id);
      onClose();
    } catch (err) {
      console.error('Failed to delete run:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleShare = () => {
    const shareText = `🏃 Join StrideCloud for "${run.title}" - ${run.distanceKm}KM on ${run.date} at ${run.time}! Meeting at: ${run.location}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div
        id="modal-run-details"
        className="bg-white border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] w-full max-w-2xl my-8 overflow-hidden text-[#1A1A1A]"
      >
        {/* Header */}
        <div className="bg-[#3B82F6] text-white px-6 py-4 border-b-4 border-black flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-black text-white text-[10px] font-black uppercase px-2 py-0.5 border border-white/20">
              {run.surface}
            </span>
            <h2 className="text-xl sm:text-2xl font-black uppercase italic tracking-tight truncate">
              {run.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-black text-white border-2 border-white flex items-center justify-center font-black hover:bg-gray-800 cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Key Metrics Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#FFFCF0] border-4 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="text-center border-r-2 border-black/20 last:border-r-0">
              <span className="text-[10px] font-black uppercase text-gray-500 block">Distance</span>
              <span className="text-2xl font-black font-mono text-[#F97316]">{run.distanceKm}KM</span>
            </div>

            <div className="text-center border-r-2 border-black/20 last:border-r-0">
              <span className="text-[10px] font-black uppercase text-gray-500 block">Pace Target</span>
              <span className="text-sm font-black font-mono text-black">{run.pace}</span>
            </div>

            <div className="text-center border-r-2 border-black/20 last:border-r-0">
              <span className="text-[10px] font-black uppercase text-gray-500 block">Date</span>
              <span className="text-sm font-black uppercase text-black">{run.date}</span>
            </div>

            <div className="text-center">
              <span className="text-[10px] font-black uppercase text-gray-500 block">Time</span>
              <span className="text-sm font-black font-mono text-black">{run.time}</span>
            </div>
          </div>

          {/* Location & Meeting Landmark */}
          <div className="bg-white border-2 border-black p-4 space-y-2">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-black uppercase text-gray-500 block">Location</span>
                <span className="font-bold text-sm text-black">{run.location}</span>
              </div>
            </div>

            <div className="flex items-start gap-2 pt-2 border-t border-black/10">
              <Navigation className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-black uppercase text-gray-500 block">Exact Meeting Spot</span>
                <span className="font-medium text-xs text-gray-800">{run.meetingPoint}</span>
              </div>
            </div>

            {run.elevationGainM !== undefined && run.elevationGainM > 0 && (
              <div className="flex items-start gap-2 pt-2 border-t border-black/10">
                <Mountain className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-black uppercase text-gray-500 block">Elevation Profile</span>
                  <span className="font-bold text-xs text-black">+{run.elevationGainM}m elevation gain</span>
                </div>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-1">
              Route Details & Pacing Notes
            </h4>
            <p className="text-sm font-medium text-gray-800 bg-[#FFFCF0] border-2 border-black p-3.5 leading-relaxed">
              {run.description}
            </p>
          </div>

          {/* Host Card */}
          <div className="flex items-center justify-between bg-white border-2 border-black p-3">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full border-2 border-black font-black text-sm flex items-center justify-center text-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                style={{ backgroundColor: run.hostAvatarColor }}
              >
                {run.hostName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <span className="text-[10px] font-black uppercase text-gray-500 block">Organized By</span>
                <span className="font-black text-sm text-black">{run.hostName}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleShare}
                className="px-3 py-1.5 border border-black text-xs font-black uppercase hover:bg-gray-100 flex items-center gap-1 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copied ? 'Copied!' : 'Share'}</span>
              </button>

              {isHost && (
                <button
                  onClick={handleDeleteRun}
                  disabled={isDeleting}
                  className="px-3 py-1.5 bg-red-100 border border-black text-xs font-black text-red-800 uppercase hover:bg-red-200 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </div>

          {/* Attendees List */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#3B82F6]" />
                <span>Runners Attending ({run.attendees.length})</span>
              </h4>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {run.attendees.map((attendee) => (
                <div
                  key={attendee.userId}
                  className="flex items-center gap-2 p-2 bg-[#FFFCF0] border border-black"
                >
                  <div
                    className="w-6 h-6 rounded-full border border-black font-black text-[10px] flex items-center justify-center text-black shrink-0"
                    style={{ backgroundColor: attendee.userAvatarColor }}
                  >
                    {attendee.userName.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="font-bold text-xs truncate">
                    {attendee.userName} {attendee.userId === currentMember.id && '(You)'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Comments & Squad Chat */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-2 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-[#F97316]" />
              <span>Pack Discussion ({comments.length})</span>
            </h4>

            <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
              {comments.length > 0 ? (
                comments.map((c) => (
                  <div
                    key={c.id}
                    className="p-2.5 bg-white border border-black flex items-start gap-2.5"
                  >
                    <div
                      className="w-6 h-6 rounded-full border border-black font-black text-[10px] flex items-center justify-center text-black shrink-0 mt-0.5"
                      style={{ backgroundColor: c.userAvatarColor }}
                    >
                      {c.userName.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-black text-xs">{c.userName}</span>
                        <span className="text-[10px] text-gray-400 font-mono">
                          {new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-gray-800 mt-0.5 leading-snug">{c.text}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 bg-gray-50 border border-black text-xs font-bold text-gray-500">
                  No questions or comments yet. Ask about parking, pacing, or gear!
                </div>
              )}
            </div>

            {/* Post comment form */}
            <form onSubmit={handleSendComment} className="flex gap-2">
              <input
                type="text"
                placeholder={`Ask a question as ${currentMember.name}...`}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 bg-[#FFFCF0] border-2 border-black px-3 py-2 text-xs font-bold text-black focus:outline-none focus:bg-white"
              />
              <button
                type="submit"
                disabled={isSubmittingComment || !commentText.trim()}
                className="px-4 py-2 bg-black text-white border-2 border-black font-black uppercase text-xs brutal-btn hover:bg-gray-800 disabled:opacity-50 flex items-center gap-1 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Post</span>
              </button>
            </form>
          </div>
        </div>

        {/* Modal Bottom Actions */}
        <div className="p-4 bg-gray-50 border-t-2 border-black flex justify-between items-center">
          <button
            onClick={onClose}
            className="px-5 py-2 border-2 border-black bg-white font-black uppercase text-xs hover:bg-gray-100 cursor-pointer"
          >
            Back to Schedule
          </button>

          <button
            onClick={() => onToggleRSVP(run)}
            className={`px-6 py-2.5 border-2 border-black font-black uppercase text-xs shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] brutal-btn flex items-center gap-2 cursor-pointer ${
              isAttending
                ? 'bg-[#22C55E] text-black hover:bg-green-600'
                : 'bg-[#F97316] text-white hover:bg-orange-600'
            }`}
          >
            {isAttending ? (
              <>
                <Check className="w-4 h-4 stroke-[3]" />
                <span>You're Attending (Click to Cancel)</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>RSVP & Join This Run</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
