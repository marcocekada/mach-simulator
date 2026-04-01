'use client';

import { MissileConfig } from '@/lib/types';

interface Props {
  missile: MissileConfig | null;
  mach: number;
  onMachChange: (mach: number) => void;
}

export default function MachControl({ missile, mach, onMachChange }: Props) {
  if (!missile) return null;

  const speedOfSound = 343; // m/s
  const velocityMs = mach * speedOfSound;
  const velocityKmh = velocityMs * 3.6;
  const velocityKnots = velocityKmh / 1.852;

  const getSpeedColor = (m: number): string => {
    if (m >= 15) return 'text-purple-400';
    if (m >= 10) return 'text-red-400';
    if (m >= 5) return 'text-orange-400';
    if (m >= 3) return 'text-yellow-400';
    return 'text-cyan-400';
  };

  const getSpeedCategory = (m: number): string => {
    if (m >= 15) return 'ULTRA-HYPERSONIC';
    if (m >= 10) return 'HIGH HYPERSONIC';
    if (m >= 5) return 'HYPERSONIC';
    if (m >= 3) return 'HIGH SUPERSONIC';
    if (m >= 1) return 'SUPERSONIC';
    return 'SUBSONIC';
  };

  const barPercent =
    ((mach - missile.minMach) / (missile.maxMach - missile.minMach)) * 100;

  return (
    <div className="bg-gray-900/80 border border-cyan-900/50 rounded-lg p-4">
      <h3 className="text-cyan-400 text-sm font-mono uppercase tracking-wider mb-3">
        Speed Control
      </h3>

      {/* Large Mach display */}
      <div className="text-center mb-4">
        <div className={`text-5xl font-bold font-mono ${getSpeedColor(mach)}`}>
          {mach.toFixed(1)}
        </div>
        <div className="text-xs text-gray-500 font-mono uppercase mt-1">
          {getSpeedCategory(mach)}
        </div>
      </div>

      {/* Slider */}
      <div className="relative mb-4">
        <input
          type="range"
          min={missile.minMach}
          max={missile.maxMach}
          step={0.1}
          value={mach}
          onChange={(e) => onMachChange(parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
        />
        <div
          className="absolute top-0 left-0 h-2 rounded-lg bg-gradient-to-r from-cyan-600 via-yellow-500 to-red-500 pointer-events-none"
          style={{ width: `${Math.max(0, Math.min(100, barPercent))}%` }}
        />
        <div className="flex justify-between text-[10px] text-gray-600 font-mono mt-1">
          <span>Mach {missile.minMach}</span>
          <span>Mach {missile.maxMach}</span>
        </div>
      </div>

      {/* Quick mach buttons */}
      <div className="flex gap-1 mb-4 flex-wrap">
        {[...new Set([missile.minMach, missile.defaultMach, missile.maxMach])].map((m) => (
          <button
            key={`preset-${m}`}
            onClick={() => onMachChange(m)}
            className={`px-2 py-1 rounded text-[10px] font-mono border transition-all ${
              Math.abs(mach - m) < 0.05
                ? 'bg-cyan-900/30 border-cyan-500/50 text-cyan-300'
                : 'bg-gray-800 border-gray-700 text-gray-500 hover:border-gray-600'
            }`}
          >
            M{m}
          </button>
        ))}
        {[5, 8, 10, 15, 20].filter(
          (m) => m >= missile.minMach && m <= missile.maxMach && ![missile.minMach, missile.defaultMach, missile.maxMach].includes(m)
        ).map((m) => (
          <button
            key={`quick-${m}`}
            onClick={() => onMachChange(m)}
            className={`px-2 py-1 rounded text-[10px] font-mono border transition-all ${
              Math.abs(mach - m) < 0.05
                ? 'bg-cyan-900/30 border-cyan-500/50 text-cyan-300'
                : 'bg-gray-800 border-gray-700 text-gray-500 hover:border-gray-600'
            }`}
          >
            M{m}
          </button>
        ))}
      </div>

      {/* Velocity conversions */}
      <div className="grid grid-cols-1 gap-1 text-xs font-mono">
        <div className="flex justify-between py-1 border-b border-gray-800">
          <span className="text-gray-500">Velocity (m/s)</span>
          <span className="text-white">{velocityMs.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
        </div>
        <div className="flex justify-between py-1 border-b border-gray-800">
          <span className="text-gray-500">Velocity (km/h)</span>
          <span className="text-white">{velocityKmh.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
        </div>
        <div className="flex justify-between py-1 border-b border-gray-800">
          <span className="text-gray-500">Velocity (knots)</span>
          <span className="text-white">{velocityKnots.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
        </div>
        <div className="flex justify-between py-1">
          <span className="text-gray-500">Km per second</span>
          <span className="text-yellow-300">{(velocityMs / 1000).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
