'use client';

import { MissileConfig } from '@/lib/types';

interface Props {
  missiles: { hypersonic: MissileConfig[]; ballistic: MissileConfig[] };
  selected: MissileConfig | null;
  onSelect: (missile: MissileConfig) => void;
  missileType: 'hypersonic' | 'ballistic';
  onTypeChange: (type: 'hypersonic' | 'ballistic') => void;
}

export default function MissileSelector({
  missiles,
  selected,
  onSelect,
  missileType,
  onTypeChange,
}: Props) {
  const list = missileType === 'hypersonic' ? missiles.hypersonic : missiles.ballistic;

  return (
    <div className="bg-gray-900/80 border border-cyan-900/50 rounded-lg p-4">
      <h3 className="text-cyan-400 text-sm font-mono uppercase tracking-wider mb-3">
        Select Missile
      </h3>

      {/* Type toggle */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => onTypeChange('hypersonic')}
          className={`flex-1 py-2 px-3 rounded text-xs font-mono uppercase tracking-wider transition-all ${
            missileType === 'hypersonic'
              ? 'bg-red-600/30 border border-red-500 text-red-300'
              : 'bg-gray-800 border border-gray-700 text-gray-500 hover:text-gray-300'
          }`}
        >
          Hypersonic
        </button>
        <button
          onClick={() => onTypeChange('ballistic')}
          className={`flex-1 py-2 px-3 rounded text-xs font-mono uppercase tracking-wider transition-all ${
            missileType === 'ballistic'
              ? 'bg-orange-600/30 border border-orange-500 text-orange-300'
              : 'bg-gray-800 border border-gray-700 text-gray-500 hover:text-gray-300'
          }`}
        >
          Ballistic
        </button>
      </div>

      {/* Missile list */}
      <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-thin">
        {list.map((m) => (
          <button
            key={m.id}
            onClick={() => onSelect(m)}
            className={`w-full text-left p-3 rounded border transition-all ${
              selected?.id === m.id
                ? 'bg-cyan-900/30 border-cyan-500/50 text-cyan-100'
                : 'bg-gray-800/50 border-gray-700/50 text-gray-400 hover:border-gray-600 hover:text-gray-200'
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <div className="text-sm font-semibold">{m.name}</div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {m.country} | {m.launchPlatform}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-mono text-yellow-400">
                  Mach {m.defaultMach}
                </div>
                <div className="text-xs text-gray-500">
                  {m.rangeKm.toLocaleString()} km
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Selected missile info */}
      {selected && (
        <div className="mt-3 p-3 bg-gray-800/50 rounded border border-gray-700/50">
          <div className="text-xs text-gray-400 leading-relaxed">
            {selected.description}
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2 text-xs font-mono">
            <div>
              <span className="text-gray-500">Range: </span>
              <span className="text-cyan-300">{selected.rangeKm.toLocaleString()} km</span>
            </div>
            <div>
              <span className="text-gray-500">Mach: </span>
              <span className="text-yellow-300">{selected.minMach}-{selected.maxMach}</span>
            </div>
            <div>
              <span className="text-gray-500">Max Alt: </span>
              <span className="text-cyan-300">{selected.maxAltitudeKm} km</span>
            </div>
            <div>
              <span className="text-gray-500">Warhead: </span>
              <span className="text-red-300">{selected.warheadKg} kg</span>
            </div>
            <div>
              <span className="text-gray-500">CEP: </span>
              <span className="text-cyan-300">{selected.cep_m} m</span>
            </div>
            <div>
              <span className="text-gray-500">Length: </span>
              <span className="text-cyan-300">{selected.lengthM} m</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
