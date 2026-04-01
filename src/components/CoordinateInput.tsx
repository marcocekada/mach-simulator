'use client';

import { useState } from 'react';
import { Coordinates, Scenario } from '@/lib/types';

interface Props {
  launchCoords: Coordinates;
  targetCoords: Coordinates;
  onLaunchChange: (coords: Coordinates) => void;
  onTargetChange: (coords: Coordinates) => void;
  scenarios: Scenario[];
  onScenarioSelect: (scenario: Scenario) => void;
}

const CITIES: { name: string; lat: number; lon: number }[] = [
  { name: 'Moscow', lat: 55.7558, lon: 37.6173 },
  { name: 'Washington DC', lat: 38.9072, lon: -77.0369 },
  { name: 'Beijing', lat: 39.9042, lon: 116.4074 },
  { name: 'London', lat: 51.5074, lon: -0.1278 },
  { name: 'Berlin', lat: 52.52, lon: 13.405 },
  { name: 'Paris', lat: 48.8566, lon: 2.3522 },
  { name: 'Rome', lat: 41.9028, lon: 12.4964 },
  { name: 'Tokyo', lat: 35.6762, lon: 139.6503 },
  { name: 'Tel Aviv', lat: 32.0853, lon: 34.7818 },
  { name: 'Taipei', lat: 25.033, lon: 121.5654 },
  { name: 'Seoul', lat: 37.5665, lon: 126.978 },
  { name: 'Tehran', lat: 35.6892, lon: 51.389 },
  { name: 'New Delhi', lat: 28.6139, lon: 77.209 },
  { name: 'Islamabad', lat: 33.6844, lon: 73.0479 },
  { name: 'Pyongyang', lat: 39.0392, lon: 125.7625 },
  { name: 'Kyiv', lat: 50.4501, lon: 30.5234 },
  { name: 'Kaliningrad', lat: 54.7104, lon: 20.4522 },
  { name: 'Vladivostok', lat: 43.1155, lon: 131.8855 },
];

export default function CoordinateInput({
  launchCoords,
  targetCoords,
  onLaunchChange,
  onTargetChange,
  scenarios,
  onScenarioSelect,
}: Props) {
  const [showScenarios, setShowScenarios] = useState(false);

  return (
    <div className="bg-gray-900/80 border border-cyan-900/50 rounded-lg p-4">
      <h3 className="text-cyan-400 text-sm font-mono uppercase tracking-wider mb-3">
        Coordinates
      </h3>

      {/* Preset scenarios */}
      <div className="mb-4">
        <button
          onClick={() => setShowScenarios(!showScenarios)}
          className="w-full py-2 px-3 bg-gray-800 border border-gray-700 rounded text-xs font-mono text-gray-300 hover:border-cyan-700 transition-all flex justify-between items-center"
        >
          <span>Preset Scenarios</span>
          <span className="text-cyan-500">{showScenarios ? '\u25B2' : '\u25BC'}</span>
        </button>
        {showScenarios && (
          <div className="mt-2 space-y-1 max-h-40 overflow-y-auto">
            {scenarios.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  onScenarioSelect(s);
                  setShowScenarios(false);
                }}
                className="w-full text-left p-2 rounded bg-gray-800/50 border border-gray-700/50 text-xs text-gray-300 hover:border-cyan-700 hover:text-cyan-200 transition-all"
              >
                <div className="font-semibold">{s.name}</div>
                <div className="text-gray-500 text-[10px]">{s.description}</div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Launch point */}
      <div className="mb-4">
        <label className="text-xs font-mono text-red-400 uppercase tracking-wider block mb-2">
          Launch Point
        </label>
        <div className="grid grid-cols-2 gap-2 mb-2">
          <div>
            <label className="text-[10px] text-gray-500 block mb-1">Latitude</label>
            <input
              type="number"
              step="0.001"
              min="-90"
              max="90"
              value={launchCoords.lat}
              onChange={(e) =>
                onLaunchChange({ ...launchCoords, lat: parseFloat(e.target.value) || 0 })
              }
              className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs font-mono text-white focus:border-red-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] text-gray-500 block mb-1">Longitude</label>
            <input
              type="number"
              step="0.001"
              min="-180"
              max="180"
              value={launchCoords.lon}
              onChange={(e) =>
                onLaunchChange({ ...launchCoords, lon: parseFloat(e.target.value) || 0 })
              }
              className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs font-mono text-white focus:border-red-500 focus:outline-none"
            />
          </div>
        </div>
        <select
          onChange={(e) => {
            const city = CITIES.find((c) => c.name === e.target.value);
            if (city) onLaunchChange({ lat: city.lat, lon: city.lon });
          }}
          className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-gray-400 focus:outline-none"
          defaultValue=""
        >
          <option value="" disabled>
            Quick city select...
          </option>
          {CITIES.map((c) => (
            <option key={`launch-${c.name}`} value={c.name}>
              {c.name} ({c.lat}, {c.lon})
            </option>
          ))}
        </select>
      </div>

      {/* Target */}
      <div>
        <label className="text-xs font-mono text-green-400 uppercase tracking-wider block mb-2">
          Target
        </label>
        <div className="grid grid-cols-2 gap-2 mb-2">
          <div>
            <label className="text-[10px] text-gray-500 block mb-1">Latitude</label>
            <input
              type="number"
              step="0.001"
              min="-90"
              max="90"
              value={targetCoords.lat}
              onChange={(e) =>
                onTargetChange({ ...targetCoords, lat: parseFloat(e.target.value) || 0 })
              }
              className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs font-mono text-white focus:border-green-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] text-gray-500 block mb-1">Longitude</label>
            <input
              type="number"
              step="0.001"
              min="-180"
              max="180"
              value={targetCoords.lon}
              onChange={(e) =>
                onTargetChange({ ...targetCoords, lon: parseFloat(e.target.value) || 0 })
              }
              className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs font-mono text-white focus:border-green-500 focus:outline-none"
            />
          </div>
        </div>
        <select
          onChange={(e) => {
            const city = CITIES.find((c) => c.name === e.target.value);
            if (city) onTargetChange({ lat: city.lat, lon: city.lon });
          }}
          className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-gray-400 focus:outline-none"
          defaultValue=""
        >
          <option value="" disabled>
            Quick city select...
          </option>
          {CITIES.map((c) => (
            <option key={`target-${c.name}`} value={c.name}>
              {c.name} ({c.lat}, {c.lon})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
