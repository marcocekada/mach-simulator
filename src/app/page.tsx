'use client';

import { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { MissileConfig, DefenseSystem, Coordinates, Scenario } from '@/lib/types';
import { FullSimulationResult, runSimulation } from '@/lib/simulation';
import MissileSelector from '@/components/MissileSelector';
import CoordinateInput from '@/components/CoordinateInput';
import MachControl from '@/components/MachControl';
import DefenseSelector from '@/components/DefenseSelector';
import TrajectoryChart from '@/components/TrajectoryChart';
import VelocityChart from '@/components/VelocityChart';
import FormulaDisplay from '@/components/FormulaDisplay';
import ResultsPanel from '@/components/ResultsPanel';
import TimelineSlider from '@/components/TimelineSlider';
import type { MapPlacementMode } from '@/components/InteractiveMap';

import missilesData from '@/config/missiles.json';
import defenseData from '@/config/defense-systems.json';
import scenariosData from '@/config/scenarios.json';

// Leaflet must be loaded client-side only (no SSR)
const InteractiveMap = dynamic(() => import('@/components/InteractiveMap'), {
  ssr: false,
  loading: () => (
    <div className="bg-gray-900/80 border border-cyan-900/50 rounded-lg flex items-center justify-center" style={{ height: '400px' }}>
      <span className="text-gray-500 font-mono text-sm">Loading map...</span>
    </div>
  ),
});

const missiles = missilesData as { hypersonic: MissileConfig[]; ballistic: MissileConfig[] };
const defenseSystems = defenseData.systems as DefenseSystem[];
const scenarios = scenariosData.scenarios as Scenario[];

export default function Home() {
  const [missileType, setMissileType] = useState<'hypersonic' | 'ballistic'>('hypersonic');
  const [selectedMissile, setSelectedMissile] = useState<MissileConfig | null>(null);
  const [mach, setMach] = useState(8);
  const [launchCoords, setLaunchCoords] = useState<Coordinates>({ lat: 54.7104, lon: 20.4522 });
  const [targetCoords, setTargetCoords] = useState<Coordinates>({ lat: 52.52, lon: 13.405 });
  const [selectedDefense, setSelectedDefense] = useState<DefenseSystem | null>(null);
  const [defenseCoords, setDefenseCoords] = useState<Coordinates>({ lat: 52.52, lon: 13.405 });
  const [result, setResult] = useState<FullSimulationResult | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [activeTab, setActiveTab] = useState<'trajectory' | 'velocity'>('trajectory');
  const [placementMode, setPlacementMode] = useState<MapPlacementMode>(null);

  const handleMissileSelect = useCallback((m: MissileConfig) => {
    setSelectedMissile(m);
    setMach(m.defaultMach);
    setResult(null);
  }, []);

  const handleTypeChange = useCallback((type: 'hypersonic' | 'ballistic') => {
    setMissileType(type);
    setSelectedMissile(null);
    setResult(null);
  }, []);

  const handleScenarioSelect = useCallback(
    (scenario: Scenario) => {
      setLaunchCoords({ lat: scenario.launchLat, lon: scenario.launchLon });
      setTargetCoords({ lat: scenario.targetLat, lon: scenario.targetLon });
      setDefenseCoords({ lat: scenario.defenseLat, lon: scenario.defenseLon });

      const allMissiles = [...missiles.hypersonic, ...missiles.ballistic];
      const m = allMissiles.find((x) => x.id === scenario.missileId);
      if (m) {
        setMissileType(m.type);
        setSelectedMissile(m);
        setMach(m.defaultMach);
      }

      const d = defenseSystems.find((x) => x.id === scenario.defenseId);
      if (d) setSelectedDefense(d);

      setResult(null);
    },
    []
  );

  const handleLaunch = useCallback(() => {
    if (!selectedMissile) return;

    setIsSimulating(true);
    setTimeout(() => {
      const sim = runSimulation({
        missile: selectedMissile,
        mach,
        launchCoords,
        targetCoords,
        defense: selectedDefense,
        defenseCoords: selectedDefense ? defenseCoords : null,
      });
      setResult(sim);
      setIsSimulating(false);
    }, 300);
  }, [selectedMissile, mach, launchCoords, targetCoords, selectedDefense, defenseCoords]);

  const handleMapPlacePoint = useCallback(
    (coords: Coordinates) => {
      if (placementMode === 'launch') {
        setLaunchCoords(coords);
      } else if (placementMode === 'target') {
        setTargetCoords(coords);
      } else if (placementMode === 'defense') {
        setDefenseCoords(coords);
      }
      setPlacementMode(null);
      setResult(null);
    },
    [placementMode]
  );

  const togglePlacementMode = (mode: MapPlacementMode) => {
    setPlacementMode((prev) => (prev === mode ? null : mode));
  };

  return (
    <div className="min-h-screen bg-[#060610] text-white">
      {/* Header */}
      <header className="border-b border-cyan-900/30 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-red-600/20 border border-red-500/40 rounded flex items-center justify-center">
              <span className="text-red-400 text-lg font-bold">M</span>
            </div>
            <div>
              <h1 className="text-lg font-bold font-mono tracking-wider text-white">
                MACH SIMULATOR
              </h1>
              <p className="text-[10px] text-gray-500 font-mono tracking-widest">
                HYPERSONIC & BALLISTIC MISSILE TRAJECTORY SIMULATOR
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-[10px] font-mono text-gray-500">
            <Link
              href="/about"
              className="text-gray-500 hover:text-cyan-400 border border-gray-700 hover:border-cyan-700 px-2.5 py-1 rounded transition-all"
            >
              ABOUT
            </Link>
            <span>
              STATUS:{' '}
              <span className={result ? 'text-green-400' : 'text-yellow-400'}>
                {isSimulating ? 'SIMULATING...' : result ? 'COMPLETE' : 'READY'}
              </span>
            </span>
            {result && (
              <span>
                T={result.simulation.totalFlightTimeS.toFixed(0)}s | D=
                {result.simulation.totalDistanceKm.toFixed(0)}km
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto p-4">
        {/* Map - always visible at top */}
        <div className="mb-4">
          {/* Map placement buttons */}
          <div className="flex gap-2 mb-2">
            <button
              onClick={() => togglePlacementMode('launch')}
              className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-all ${
                placementMode === 'launch'
                  ? 'bg-red-600/30 border-red-500 text-red-300 shadow-lg shadow-red-900/30'
                  : 'bg-gray-800 border-gray-700 text-gray-500 hover:border-red-700 hover:text-red-400'
              }`}
            >
              {placementMode === 'launch' ? '[ Placing Launch... ]' : 'Set Launch on Map'}
            </button>
            <button
              onClick={() => togglePlacementMode('target')}
              className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-all ${
                placementMode === 'target'
                  ? 'bg-orange-600/30 border-orange-500 text-orange-300 shadow-lg shadow-orange-900/30'
                  : 'bg-gray-800 border-gray-700 text-gray-500 hover:border-orange-700 hover:text-orange-400'
              }`}
            >
              {placementMode === 'target' ? '[ Placing Target... ]' : 'Set Target on Map'}
            </button>
            {selectedDefense && (
              <button
                onClick={() => togglePlacementMode('defense')}
                className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-all ${
                  placementMode === 'defense'
                    ? 'bg-green-600/30 border-green-500 text-green-300 shadow-lg shadow-green-900/30'
                    : 'bg-gray-800 border-gray-700 text-gray-500 hover:border-green-700 hover:text-green-400'
                }`}
              >
                {placementMode === 'defense' ? '[ Placing Defense... ]' : 'Set Defense on Map'}
              </button>
            )}
            {placementMode && (
              <button
                onClick={() => setPlacementMode(null)}
                className="px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border border-gray-700 text-gray-500 hover:border-gray-600 hover:text-gray-300"
              >
                Cancel
              </button>
            )}
          </div>

          <InteractiveMap
            launchCoords={launchCoords}
            targetCoords={targetCoords}
            defenseCoords={selectedDefense ? defenseCoords : null}
            trajectory={result?.simulation.trajectory ?? []}
            interceptPoint={result?.interception?.interceptPoint ?? null}
            placementMode={placementMode}
            onPlacePoint={handleMapPlacePoint}
            hasDefense={!!selectedDefense}
          />
        </div>

        <div className="grid grid-cols-12 gap-4">
          {/* Left column - Controls */}
          <div className="col-span-12 lg:col-span-3 space-y-4">
            <MissileSelector
              missiles={missiles}
              selected={selectedMissile}
              onSelect={handleMissileSelect}
              missileType={missileType}
              onTypeChange={handleTypeChange}
            />

            <MachControl
              missile={selectedMissile}
              mach={mach}
              onMachChange={setMach}
            />

            <CoordinateInput
              launchCoords={launchCoords}
              targetCoords={targetCoords}
              onLaunchChange={setLaunchCoords}
              onTargetChange={setTargetCoords}
              scenarios={scenarios}
              onScenarioSelect={handleScenarioSelect}
            />

            <DefenseSelector
              systems={defenseSystems}
              selected={selectedDefense}
              onSelect={setSelectedDefense}
              defenseCoords={defenseCoords}
              onCoordsChange={setDefenseCoords}
            />

            {/* Launch button */}
            <button
              onClick={handleLaunch}
              disabled={!selectedMissile || isSimulating}
              className={`w-full py-4 rounded-lg font-mono text-sm uppercase tracking-widest font-bold transition-all ${
                !selectedMissile
                  ? 'bg-gray-800 text-gray-600 border border-gray-700 cursor-not-allowed'
                  : isSimulating
                    ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-600 animate-pulse'
                    : 'bg-red-600/20 text-red-400 border border-red-500 hover:bg-red-600/40 hover:shadow-lg hover:shadow-red-900/50 active:scale-95'
              }`}
            >
              {isSimulating ? 'SIMULATING...' : !selectedMissile ? 'SELECT MISSILE' : 'LAUNCH SIMULATION'}
            </button>
          </div>

          {/* Center column - Charts & Formulas */}
          <div className="col-span-12 lg:col-span-6 space-y-4">
            {!result ? (
              <div className="bg-gray-900/80 border border-cyan-900/50 rounded-lg p-12 text-center">
                <div className="text-6xl mb-4 text-gray-700 font-mono">///</div>
                <h2 className="text-xl font-mono text-gray-500 mb-2">
                  MACH SIMULATOR
                </h2>
                <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
                  Select a missile, configure launch and target coordinates,
                  set the Mach speed and launch the simulation.
                </p>
                <div className="mt-6 grid grid-cols-3 gap-4 text-xs font-mono text-gray-600 max-w-lg mx-auto">
                  <div className="p-3 bg-gray-800/30 rounded border border-gray-800">
                    <div className="text-red-500 text-lg mb-1">01</div>
                    Select type and missile
                  </div>
                  <div className="p-3 bg-gray-800/30 rounded border border-gray-800">
                    <div className="text-yellow-500 text-lg mb-1">02</div>
                    Set coordinates and Mach
                  </div>
                  <div className="p-3 bg-gray-800/30 rounded border border-gray-800">
                    <div className="text-green-500 text-lg mb-1">03</div>
                    Launch simulation
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Chart tabs */}
                <div className="flex gap-1 bg-gray-900/80 border border-cyan-900/50 rounded-lg p-1">
                  {[
                    { key: 'trajectory' as const, label: 'Trajectory' },
                    { key: 'velocity' as const, label: 'Velocity' },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`flex-1 py-2 px-3 rounded text-xs font-mono uppercase tracking-wider transition-all ${
                        activeTab === tab.key
                          ? 'bg-cyan-900/30 border border-cyan-500/50 text-cyan-300'
                          : 'text-gray-500 hover:text-gray-300'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {activeTab === 'trajectory' && (
                  <TrajectoryChart
                    trajectory={result.simulation.trajectory}
                    missileType={result.simulation.missile.type}
                    interceptPointTime={
                      result.interception?.interceptPoint?.time ?? null
                    }
                  />
                )}
                {activeTab === 'velocity' && (
                  <VelocityChart trajectory={result.simulation.trajectory} />
                )}

                <TimelineSlider trajectory={result.simulation.trajectory} />

                <FormulaDisplay
                  steps={result.formulaSteps}
                  interceptionSteps={result.interceptionFormulaSteps}
                />
              </>
            )}
          </div>

          {/* Right column - Results */}
          <div className="col-span-12 lg:col-span-3 space-y-4">
            {result ? (
              <ResultsPanel
                simulation={result.simulation}
                interception={result.interception}
              />
            ) : (
              <div className="bg-gray-900/80 border border-cyan-900/50 rounded-lg p-4">
                <h3 className="text-cyan-400 text-sm font-mono uppercase tracking-wider mb-3">
                  System Info
                </h3>
                <div className="space-y-3 text-xs font-mono text-gray-500">
                  <div className="p-2 bg-gray-800/30 rounded border border-gray-800">
                    <div className="text-cyan-400 mb-1">Haversine Formula</div>
                    <div className="text-[10px]">
                      Computes the great-circle (orthodromic) distance between two points on the Earth surface
                    </div>
                  </div>
                  <div className="p-2 bg-gray-800/30 rounded border border-gray-800">
                    <div className="text-yellow-400 mb-1">Ballistic Trajectory</div>
                    <div className="text-[10px]">
                      Parabolic motion equations with atmospheric drag and Earth curvature corrections
                    </div>
                  </div>
                  <div className="p-2 bg-gray-800/30 rounded border border-gray-800">
                    <div className="text-red-400 mb-1">Hypersonic Model</div>
                    <div className="text-[10px]">
                      Sustained scramjet flight with skip-glide profile and evasive maneuvers
                    </div>
                  </div>
                  <div className="p-2 bg-gray-800/30 rounded border border-gray-800">
                    <div className="text-green-400 mb-1">Interception Analysis</div>
                    <div className="text-[10px]">
                      Pk with corrective factors for speed, altitude, maneuverability and reaction time
                    </div>
                  </div>
                  <div className="p-2 bg-gray-800/30 rounded border border-gray-800">
                    <div className="text-purple-400 mb-1">Atmospheric Model</div>
                    <div className="text-[10px]">
                      Exponential density, ISA speed of sound, dynamic pressure and drag force
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-8 py-4 text-center text-[10px] text-gray-600 font-mono">
        MACH SIMULATOR v1.0 | Educational simulation | Data is approximate and for illustrative purposes only
      </footer>
    </div>
  );
}
