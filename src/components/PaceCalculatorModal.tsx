import React, { useState } from 'react';
import { Calculator, X, Clock, Flame, Zap } from 'lucide-react';

interface PaceCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PaceCalculatorModal: React.FC<PaceCalculatorModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [distanceKm, setDistanceKm] = useState('10');
  const [hours, setHours] = useState('0');
  const [minutes, setMinutes] = useState('52');
  const [seconds, setSeconds] = useState('30');

  if (!isOpen) return null;

  const totalMinutes =
    (parseInt(hours) || 0) * 60 +
    (parseInt(minutes) || 0) +
    (parseInt(seconds) || 0) / 60;
  const dist = parseFloat(distanceKm) || 1;

  const pacePerKmDecimal = totalMinutes / dist;
  const paceMin = Math.floor(pacePerKmDecimal);
  const paceSec = Math.round((pacePerKmDecimal - paceMin) * 60);
  const paceStr = `${paceMin}:${paceSec < 10 ? '0' : ''}${paceSec} /km`;

  const pacePerMileDecimal = pacePerKmDecimal * 1.60934;
  const paceMileMin = Math.floor(pacePerMileDecimal);
  const paceMileSec = Math.round((pacePerMileDecimal - paceMileMin) * 60);
  const paceMileStr = `${paceMileMin}:${paceMileSec < 10 ? '0' : ''}${paceMileSec} /mi`;

  const speedKmh = ((dist / (totalMinutes / 60)) || 0).toFixed(2);

  const presets = [
    { name: '5K', dist: '5', time: { h: '0', m: '25', s: '00' } },
    { name: '10K', dist: '10', time: { h: '0', m: '52', s: '30' } },
    { name: 'Half Marathon', dist: '21.0975', time: { h: '1', m: '55', s: '00' } },
    { name: 'Marathon', dist: '42.195', time: { h: '3', m: '59', s: '00' } },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div
        id="modal-pace-calc"
        className="bg-white border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] w-full max-w-lg overflow-hidden text-[#1A1A1A]"
      >
        <div className="bg-[#3B82F6] text-white px-6 py-4 border-b-4 border-black flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="w-6 h-6 stroke-[2.5]" />
            <h2 className="text-xl font-black uppercase italic tracking-tight">
              Runner Pace & Split Calculator
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-black text-white border-2 border-white flex items-center justify-center font-black hover:bg-gray-800 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Quick Presets */}
          <div className="flex flex-wrap gap-2">
            {presets.map((p) => (
              <button
                key={p.name}
                onClick={() => {
                  setDistanceKm(p.dist);
                  setHours(p.time.h);
                  setMinutes(p.time.m);
                  setSeconds(p.time.s);
                }}
                className="px-2.5 py-1 bg-[#FFFCF0] border-2 border-black font-black uppercase text-[10px] hover:bg-yellow-200 cursor-pointer"
              >
                {p.name}
              </button>
            ))}
          </div>

          {/* Inputs */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase mb-1">
                Distance (KM)
              </label>
              <input
                type="number"
                step="0.01"
                value={distanceKm}
                onChange={(e) => setDistanceKm(e.target.value)}
                className="w-full bg-[#FFFCF0] border-2 border-black p-2.5 font-mono font-black text-base"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase mb-1">
                Target Time (H : M : S)
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  className="w-full bg-[#FFFCF0] border-2 border-black p-2 font-mono text-center font-bold text-sm"
                  placeholder="0"
                />
                <span className="font-black">:</span>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                  className="w-full bg-[#FFFCF0] border-2 border-black p-2 font-mono text-center font-bold text-sm"
                  placeholder="00"
                />
                <span className="font-black">:</span>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={seconds}
                  onChange={(e) => setSeconds(e.target.value)}
                  className="w-full bg-[#FFFCF0] border-2 border-black p-2 font-mono text-center font-bold text-sm"
                  placeholder="00"
                />
              </div>
            </div>
          </div>

          {/* Results Card */}
          <div className="bg-[#22C55E] p-4 border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] text-[#1A1A1A]">
            <span className="bg-black text-white text-[10px] px-2 py-0.5 uppercase font-bold tracking-widest inline-block mb-2">
              Calculated Target Pace
            </span>

            <div className="grid grid-cols-2 gap-4 mt-2">
              <div>
                <span className="text-[10px] font-black uppercase opacity-80 block">Pace per Kilometer</span>
                <span className="text-3xl font-black font-mono tracking-tight">{paceStr}</span>
              </div>

              <div>
                <span className="text-[10px] font-black uppercase opacity-80 block">Pace per Mile</span>
                <span className="text-3xl font-black font-mono tracking-tight">{paceMileStr}</span>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t-2 border-black flex justify-between font-black text-xs uppercase">
              <span>Avg Speed: {speedKmh} km/h</span>
              <span>1K split: {paceStr.replace(' /km', '')}</span>
            </div>
          </div>
        </div>

        <div className="p-4 bg-gray-50 border-t-2 border-black flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-black text-white border-2 border-black font-black uppercase text-xs brutal-btn hover:bg-gray-800 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
