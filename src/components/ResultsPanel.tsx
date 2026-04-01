'use client';

import { SimulationResult, InterceptionResult } from '@/lib/types';

interface Props {
  simulation: SimulationResult;
  interception: InterceptionResult | null;
}

export default function ResultsPanel({ simulation, interception }: Props) {
  const s = simulation;

  const formatTime = (seconds: number): string => {
    if (seconds < 60) return `${seconds.toFixed(1)}s`;
    const m = Math.floor(seconds / 60);
    const sec = seconds % 60;
    if (m < 60) return `${m}m ${sec.toFixed(0)}s`;
    const h = Math.floor(m / 60);
    const min = m % 60;
    return `${h}h ${min}m ${sec.toFixed(0)}s`;
  };

  return (
    <div className="bg-gray-900/80 border border-cyan-900/50 rounded-lg p-4">
      <h3 className="text-cyan-400 text-sm font-mono uppercase tracking-wider mb-4">
        Simulation Results
      </h3>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <StatCard
          label="Total Distance"
          value={`${s.totalDistanceKm.toLocaleString('en-US', { maximumFractionDigits: 1 })} km`}
          color="cyan"
        />
        <StatCard
          label="Flight Time"
          value={formatTime(s.totalFlightTimeS)}
          color="yellow"
          highlight
        />
        <StatCard
          label="Max Velocity"
          value={`Mach ${s.maxVelocityMach.toFixed(1)}`}
          sub={`${s.maxVelocityKmh.toLocaleString('en-US', { maximumFractionDigits: 0 })} km/h`}
          color="red"
        />
        <StatCard
          label="Max Altitude"
          value={`${s.maxAltitudeKm.toFixed(1)} km`}
          sub={s.maxAltitudeKm > 100 ? 'EXOSPACE' : 'ATMOSPHERE'}
          color="purple"
        />
        <StatCard
          label="Impact Velocity"
          value={`Mach ${s.impactVelocityMach.toFixed(1)}`}
          sub={`${(s.impactVelocityMach * 343 * 3.6).toLocaleString('en-US', { maximumFractionDigits: 0 })} km/h`}
          color="orange"
        />
        <StatCard
          label="Impact Angle"
          value={`${s.impactAngleDeg.toFixed(1)}deg`}
          color="cyan"
        />
      </div>

      {/* Flight phases */}
      <div className="mb-4">
        <h4 className="text-xs font-mono text-gray-400 uppercase tracking-wider mb-2">
          Flight Phases
        </h4>
        <div className="space-y-1">
          {s.phases.map((phase, i) => {
            const duration = phase.endTime - phase.startTime;
            const pct =
              s.totalFlightTimeS > 0
                ? (duration / s.totalFlightTimeS) * 100
                : 0;
            const phaseColors: Record<string, string> = {
              boost: 'bg-orange-500',
              ascent: 'bg-yellow-500',
              midcourse: 'bg-yellow-400',
              cruise: 'bg-cyan-500',
              glide: 'bg-green-500',
              terminal: 'bg-red-500',
              impact: 'bg-red-700',
            };

            return (
              <div key={i} className="flex items-center gap-2">
                <div className="w-20 text-[10px] font-mono text-gray-400 uppercase">
                  {phase.phase}
                </div>
                <div className="flex-1 bg-gray-800 rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${phaseColors[phase.phase] || 'bg-gray-500'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="w-16 text-[10px] font-mono text-gray-400 text-right">
                  {formatTime(duration)}
                </div>
                <div className="w-16 text-[10px] font-mono text-gray-500 text-right">
                  M{phase.avgVelocityMach.toFixed(1)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interception */}
      {interception && (
        <div
          className={`p-4 rounded border ${
            interception.canIntercept
              ? 'bg-green-900/15 border-green-500/40'
              : 'bg-red-900/15 border-red-500/40'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <h4
              className={`text-sm font-mono font-bold uppercase ${
                interception.canIntercept ? 'text-green-400' : 'text-red-400'
              }`}
            >
              {interception.canIntercept
                ? 'INTERCEPTION POSSIBLE'
                : 'INTERCEPTION NOT POSSIBLE'}
            </h4>
            <div
              className={`text-2xl font-bold font-mono ${
                interception.canIntercept ? 'text-green-300' : 'text-red-300'
              }`}
            >
              {(interception.probabilityWithSalvo * 100).toFixed(1)}%
            </div>
          </div>

          {interception.canIntercept && interception.interceptPoint && (
            <div className="grid grid-cols-2 gap-2 mb-3 text-xs font-mono">
              <div>
                <span className="text-gray-500">Single Pk: </span>
                <span className="text-green-300">
                  {(interception.probability * 100).toFixed(1)}%
                </span>
              </div>
              <div>
                <span className="text-gray-500">Salvo Pk ({interception.salvoSize}): </span>
                <span className="text-green-300">
                  {(interception.probabilityWithSalvo * 100).toFixed(1)}%
                </span>
              </div>
              <div>
                <span className="text-gray-500">Altitude: </span>
                <span className="text-cyan-300">
                  {interception.interceptAltitudeKm.toFixed(1)} km
                </span>
              </div>
              <div>
                <span className="text-gray-500">Distance: </span>
                <span className="text-cyan-300">
                  {interception.interceptDistanceKm.toFixed(1)} km
                </span>
              </div>
              <div>
                <span className="text-gray-500">Time: </span>
                <span className="text-yellow-300">
                  {formatTime(interception.interceptTimeS)}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Target Mach: </span>
                <span className="text-orange-300">
                  M{interception.targetSpeedAtInterceptMach.toFixed(1)}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Window: </span>
                <span className="text-yellow-300">
                  {interception.engagementWindowS.toFixed(1)}s
                </span>
              </div>
              <div>
                <span className="text-gray-500">Reaction: </span>
                <span className="text-orange-300">
                  {interception.timeToReactS}s
                </span>
              </div>
            </div>
          )}

          <div className="space-y-1">
            {interception.reasons.map((reason, i) => (
              <div
                key={i}
                className={`text-[10px] font-mono ${
                  interception.canIntercept ? 'text-green-400/70' : 'text-red-400/70'
                }`}
              >
                &gt; {reason}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  color,
  highlight,
}: {
  label: string;
  value: string;
  sub?: string;
  color: string;
  highlight?: boolean;
}) {
  const colorMap: Record<string, string> = {
    cyan: 'text-cyan-300',
    yellow: 'text-yellow-300',
    red: 'text-red-300',
    purple: 'text-purple-300',
    orange: 'text-orange-300',
    green: 'text-green-300',
  };

  const borderMap: Record<string, string> = {
    cyan: 'border-cyan-900/30',
    yellow: 'border-yellow-900/30',
    red: 'border-red-900/30',
    purple: 'border-purple-900/30',
    orange: 'border-orange-900/30',
    green: 'border-green-900/30',
  };

  return (
    <div
      className={`p-2.5 rounded border bg-gray-800/40 ${borderMap[color] || 'border-gray-700/50'}`}
    >
      <div className="text-[10px] text-gray-500 font-mono uppercase">{label}</div>
      <div
        className={`text-base font-bold font-mono ${colorMap[color] || 'text-white'} ${
          highlight ? 'animate-pulse' : ''
        }`}
      >
        {value}
      </div>
      {sub && (
        <div className="text-[10px] text-gray-500 font-mono">{sub}</div>
      )}
    </div>
  );
}
