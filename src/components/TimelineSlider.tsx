'use client';

import { useState } from 'react';
import { TrajectoryPoint } from '@/lib/types';

interface Props {
  trajectory: TrajectoryPoint[];
}

export default function TimelineSlider({ trajectory }: Props) {
  const [index, setIndex] = useState(0);

  if (trajectory.length === 0) return null;

  const point = trajectory[Math.min(index, trajectory.length - 1)];
  const maxTime = trajectory[trajectory.length - 1]?.time || 1;

  const phaseColors: Record<string, string> = {
    boost: 'text-orange-400',
    ascent: 'text-yellow-400',
    midcourse: 'text-yellow-300',
    cruise: 'text-cyan-400',
    glide: 'text-green-400',
    terminal: 'text-red-400',
    impact: 'text-red-500',
  };

  return (
    <div className="bg-gray-900/80 border border-cyan-900/50 rounded-lg p-4">
      <h3 className="text-cyan-400 text-sm font-mono uppercase tracking-wider mb-3">
        Flight Timeline
      </h3>

      <input
        type="range"
        min={0}
        max={trajectory.length - 1}
        step={1}
        value={index}
        onChange={(e) => setIndex(parseInt(e.target.value))}
        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500 mb-3"
      />

      <div className="text-center mb-3">
        <span className="text-2xl font-mono font-bold text-white">
          T+{point.time}s
        </span>
        <span className={`ml-3 text-xs font-mono uppercase ${phaseColors[point.phase] || 'text-gray-400'}`}>
          {point.phase}
        </span>
      </div>

      {/* Instantaneous data */}
      <div className="grid grid-cols-4 gap-2 text-xs font-mono">
        <div className="bg-gray-800/50 rounded p-2 text-center">
          <div className="text-gray-500 text-[10px]">ALTITUDE</div>
          <div className="text-cyan-300 font-bold">{point.altitudeKm.toFixed(1)} km</div>
        </div>
        <div className="bg-gray-800/50 rounded p-2 text-center">
          <div className="text-gray-500 text-[10px]">VELOCITY</div>
          <div className="text-yellow-300 font-bold">M{point.velocityMach.toFixed(1)}</div>
          <div className="text-gray-500 text-[9px]">{point.velocityKmh.toLocaleString('en-US', { maximumFractionDigits: 0 })} km/h</div>
        </div>
        <div className="bg-gray-800/50 rounded p-2 text-center">
          <div className="text-gray-500 text-[10px]">FROM LAUNCH</div>
          <div className="text-green-300 font-bold">{point.distanceFromLaunchKm.toFixed(0)} km</div>
        </div>
        <div className="bg-gray-800/50 rounded p-2 text-center">
          <div className="text-gray-500 text-[10px]">TO TARGET</div>
          <div className="text-red-300 font-bold">{point.distanceToTargetKm.toFixed(0)} km</div>
        </div>
      </div>

      {/* Physics data */}
      <div className="grid grid-cols-3 gap-2 mt-2 text-xs font-mono">
        <div className="bg-gray-800/50 rounded p-2 text-center">
          <div className="text-gray-500 text-[10px]">DYN. PRESSURE</div>
          <div className="text-purple-300">{point.dynamicPressureKPa.toFixed(2)} kPa</div>
        </div>
        <div className="bg-gray-800/50 rounded p-2 text-center">
          <div className="text-gray-500 text-[10px]">DRAG</div>
          <div className="text-orange-300">{point.dragForceN.toFixed(0)} N</div>
        </div>
        <div className="bg-gray-800/50 rounded p-2 text-center">
          <div className="text-gray-500 text-[10px]">AIR DENSITY</div>
          <div className="text-cyan-300">{point.airDensity.toExponential(2)}</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-3 flex items-center gap-2">
        <span className="text-[10px] text-gray-500 font-mono">0s</span>
        <div className="flex-1 bg-gray-800 rounded-full h-1.5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-orange-500 via-cyan-500 to-red-500"
            style={{ width: `${(point.time / maxTime) * 100}%` }}
          />
        </div>
        <span className="text-[10px] text-gray-500 font-mono">{maxTime}s</span>
      </div>

      {/* Instantaneous coordinates */}
      <div className="mt-2 text-center text-[10px] font-mono text-gray-500">
        Position: {point.lat.toFixed(4)}N, {point.lon.toFixed(4)}E
      </div>
    </div>
  );
}
