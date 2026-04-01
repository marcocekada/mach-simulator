'use client';

import { DefenseSystem, Coordinates } from '@/lib/types';

interface Props {
  systems: DefenseSystem[];
  selected: DefenseSystem | null;
  onSelect: (system: DefenseSystem | null) => void;
  defenseCoords: Coordinates;
  onCoordsChange: (coords: Coordinates) => void;
}

export default function DefenseSelector({
  systems,
  selected,
  onSelect,
  defenseCoords,
  onCoordsChange,
}: Props) {
  return (
    <div className="bg-gray-900/80 border border-cyan-900/50 rounded-lg p-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-cyan-400 text-sm font-mono uppercase tracking-wider">
          Defense System
        </h3>
        {selected && (
          <button
            onClick={() => onSelect(null)}
            className="text-[10px] text-gray-500 hover:text-red-400 font-mono"
          >
            [REMOVE]
          </button>
        )}
      </div>

      {/* System list */}
      <div className="space-y-1.5 max-h-48 overflow-y-auto mb-3">
        {systems.map((sys) => (
          <button
            key={sys.id}
            onClick={() => onSelect(sys)}
            className={`w-full text-left p-2.5 rounded border transition-all ${
              selected?.id === sys.id
                ? 'bg-green-900/20 border-green-500/50 text-green-100'
                : 'bg-gray-800/50 border-gray-700/50 text-gray-400 hover:border-gray-600 hover:text-gray-200'
            }`}
          >
            <div className="flex justify-between items-center">
              <div>
                <div className="text-xs font-semibold">{sys.name}</div>
                <div className="text-[10px] text-gray-500">
                  {sys.country} | {sys.type}
                </div>
              </div>
              <div className="text-right text-[10px] font-mono">
                <div className="text-green-400">Pk {(sys.pkSingleShot * 100).toFixed(0)}%</div>
                <div className="text-gray-500">Max M{sys.maxTargetSpeedMach}</div>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Defense coordinates */}
      {selected && (
        <>
          <label className="text-xs font-mono text-green-400 uppercase tracking-wider block mb-2">
            Defense Position
          </label>
          <div className="grid grid-cols-2 gap-2 mb-3">
            <div>
              <label className="text-[10px] text-gray-500 block mb-1">Lat</label>
              <input
                type="number"
                step="0.001"
                value={defenseCoords.lat}
                onChange={(e) =>
                  onCoordsChange({ ...defenseCoords, lat: parseFloat(e.target.value) || 0 })
                }
                className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs font-mono text-white focus:border-green-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] text-gray-500 block mb-1">Lon</label>
              <input
                type="number"
                step="0.001"
                value={defenseCoords.lon}
                onChange={(e) =>
                  onCoordsChange({ ...defenseCoords, lon: parseFloat(e.target.value) || 0 })
                }
                className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs font-mono text-white focus:border-green-500 focus:outline-none"
              />
            </div>
          </div>

          {/* System specs */}
          <div className="p-3 bg-gray-800/50 rounded border border-gray-700/50">
            <div className="text-[10px] text-gray-400 mb-2">{selected.description}</div>
            <div className="grid grid-cols-2 gap-1 text-[10px] font-mono">
              <div>
                <span className="text-gray-500">Range: </span>
                <span className="text-cyan-300">
                  {selected.minInterceptRangeKm}-{selected.maxInterceptRangeKm} km
                </span>
              </div>
              <div>
                <span className="text-gray-500">Altitude: </span>
                <span className="text-cyan-300">
                  {selected.minInterceptAltitudeKm}-{selected.maxInterceptAltitudeKm} km
                </span>
              </div>
              <div>
                <span className="text-gray-500">Max Target: </span>
                <span className="text-yellow-300">Mach {selected.maxTargetSpeedMach}</span>
              </div>
              <div>
                <span className="text-gray-500">Interceptor: </span>
                <span className="text-yellow-300">Mach {selected.interceptorSpeedMach}</span>
              </div>
              <div>
                <span className="text-gray-500">Reaction: </span>
                <span className="text-orange-300">{selected.reactionTimeS}s</span>
              </div>
              <div>
                <span className="text-gray-500">Sim. targets: </span>
                <span className="text-cyan-300">{selected.simultaneousTargets}</span>
              </div>
              <div>
                <span className="text-gray-500">Ready: </span>
                <span className="text-green-300">{selected.interceptorsReady}</span>
              </div>
              <div>
                <span className="text-gray-500">Base Pk: </span>
                <span className="text-green-300">{(selected.pkSingleShot * 100).toFixed(0)}%</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
