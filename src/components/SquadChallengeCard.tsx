import React, { useState } from 'react';
import { PlusCircle, Flame, Trophy, Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import { SquadGoal, ClubMember } from '../types';
import { logMemberDistance } from '../lib/firebase';

interface SquadChallengeCardProps {
  squadGoal: SquadGoal;
  currentMember: ClubMember;
  onGoalUpdated?: () => void;
}

export const SquadChallengeCard: React.FC<SquadChallengeCardProps> = ({
  squadGoal,
  currentMember,
}) => {
  const [isLogging, setIsLogging] = useState(false);
  const [kmToLog, setKmToLog] = useState('5.0');
  const [submitting, setSubmitting] = useState(false);
  const [justLogged, setJustLogged] = useState(false);

  const percentage = Math.min(
    100,
    Math.round((squadGoal.currentKm / squadGoal.targetKm) * 100)
  );

  const handleLogKm = async (e: React.FormEvent) => {
    e.preventDefault();
    const distance = parseFloat(kmToLog);
    if (isNaN(distance) || distance <= 0) return;

    setSubmitting(true);
    try {
      await logMemberDistance(currentMember.id, distance);
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#22C55E', '#FACC15', '#F97316', '#3B82F6']
      });
      setJustLogged(true);
      setTimeout(() => {
        setJustLogged(false);
        setIsLogging(false);
      }, 1200);
    } catch (err) {
      console.error('Failed to log mileage:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      id="squad-challenge-card"
      className="bg-[#22C55E] p-6 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-[#1A1A1A] relative flex flex-col justify-between"
    >
      <div>
        <div className="flex justify-between items-center">
          <span className="bg-black text-white text-[10px] px-2.5 py-1 uppercase font-bold tracking-widest inline-block">
            Active Challenge
          </span>
          <div className="flex items-center gap-1 bg-white/90 px-2 py-0.5 border-2 border-black text-[10px] font-black uppercase">
            <Flame className="w-3.5 h-3.5 text-[#F97316] fill-[#F97316]" />
            <span>{squadGoal.month}</span>
          </div>
        </div>

        <h2 className="text-4xl font-black mt-4 leading-none uppercase italic tracking-tight">
          {squadGoal.targetKm}KM
          <br />
          SQUAD GOAL
        </h2>

        <p className="font-bold uppercase text-xs mt-3 opacity-90">
          {squadGoal.targetKm - squadGoal.currentKm > 0
            ? `${(squadGoal.targetKm - squadGoal.currentKm).toFixed(1)} KM remaining for ${squadGoal.month}`
            : `🎉 Goal achieved for ${squadGoal.month}!`}
        </p>

        {/* Progress Bar */}
        <div className="mt-5 h-6 w-full bg-white border-2 border-black p-0.5 relative overflow-hidden">
          <div
            className="h-full bg-[#FACC15] border-r-2 border-black transition-all duration-700 ease-out"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="flex justify-between mt-2 font-black text-xs uppercase">
          <span>{squadGoal.currentKm.toFixed(1)}KM Logged</span>
          <span className="bg-black text-white px-1.5 py-0.5">{percentage}%</span>
        </div>
      </div>

      {/* Quick Mileage Logger trigger */}
      <div className="mt-5 pt-4 border-t-2 border-black border-dashed">
        {!isLogging ? (
          <button
            id="btn-open-log-distance"
            onClick={() => setIsLogging(true)}
            className="w-full flex items-center justify-center gap-2 bg-white text-black py-2.5 px-3 border-2 border-black font-black uppercase text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] brutal-btn hover:bg-yellow-50 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-[#F97316]" />
            <span>+ Log My KM to Squad Goal</span>
          </button>
        ) : (
          <form onSubmit={handleLogKm} className="bg-white p-3 border-2 border-black space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase">Log distance as {currentMember.name}</span>
              <button
                type="button"
                onClick={() => setIsLogging(false)}
                className="text-xs font-black text-gray-500 hover:text-black cursor-pointer"
              >
                ✕
              </button>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="number"
                  step="0.1"
                  min="0.5"
                  max="100"
                  value={kmToLog}
                  onChange={(e) => setKmToLog(e.target.value)}
                  className="w-full bg-[#FFFCF0] border-2 border-black px-2 py-1.5 font-mono font-black text-sm text-black focus:outline-none focus:bg-yellow-100"
                  required
                />
                <span className="absolute right-2 top-1.5 font-black text-xs text-gray-500">KM</span>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="bg-black text-white px-4 py-1.5 font-black uppercase text-xs border-2 border-black brutal-btn hover:bg-gray-800 disabled:opacity-50 flex items-center gap-1 cursor-pointer"
              >
                {justLogged ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-green-400" />
                    <span>Done!</span>
                  </>
                ) : (
                  <span>Add KM</span>
                )}
              </button>
            </div>
            
            {/* Quick Chips */}
            <div className="flex gap-1.5">
              {['3.0', '5.0', '10.0', '15.0'].map((val) => (
                <button
                  type="button"
                  key={val}
                  onClick={() => setKmToLog(val)}
                  className="px-2 py-0.5 bg-gray-100 border border-black text-[10px] font-black uppercase hover:bg-yellow-200 cursor-pointer"
                >
                  +{val}k
                </button>
              ))}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
