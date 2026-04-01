// ============================================================
// MACH SIMULATOR - Type Definitions
// ============================================================

export interface Coordinates {
  lat: number;
  lon: number;
}

export interface MissileConfig {
  id: string;
  name: string;
  country: string;
  type: 'hypersonic' | 'ballistic';
  class?: string;
  maxMach: number;
  defaultMach: number;
  minMach: number;
  rangeKm: number;
  maxAltitudeKm: number;
  cruiseAltitudeKm?: number;
  apogeeFactorRange?: number;
  warheadKg: number;
  lengthM: number;
  launchPlatform: string;
  cep_m: number;
  burnTimeS?: number;
  stages?: number;
  description: string;
}

export interface DefenseSystem {
  id: string;
  name: string;
  country: string;
  type: string;
  maxInterceptAltitudeKm: number;
  minInterceptAltitudeKm: number;
  maxInterceptRangeKm: number;
  minInterceptRangeKm: number;
  maxTargetSpeedMach: number;
  interceptorSpeedMach: number;
  reactionTimeS: number;
  pkSingleShot: number;
  simultaneousTargets: number;
  trackingTargets: number;
  interceptorsReady: number;
  description: string;
}

export interface Scenario {
  id: string;
  name: string;
  launchLat: number;
  launchLon: number;
  targetLat: number;
  targetLon: number;
  missileId: string;
  defenseId: string;
  defenseLat: number;
  defenseLon: number;
  description: string;
}

export interface TrajectoryPoint {
  time: number;           // seconds from launch
  lat: number;
  lon: number;
  altitudeKm: number;
  velocityMach: number;
  velocityMs: number;
  velocityKmh: number;
  distanceFromLaunchKm: number;
  distanceToTargetKm: number;
  phase: FlightPhase;
  dynamicPressureKPa: number;
  dragForceN: number;
  airDensity: number;
}

export type FlightPhase =
  | 'boost'
  | 'ascent'
  | 'midcourse'
  | 'cruise'
  | 'glide'
  | 'terminal'
  | 'impact';

export interface SimulationResult {
  missile: MissileConfig;
  launchCoords: Coordinates;
  targetCoords: Coordinates;
  totalDistanceKm: number;
  totalFlightTimeS: number;
  maxAltitudeKm: number;
  maxVelocityMach: number;
  maxVelocityMs: number;
  maxVelocityKmh: number;
  impactVelocityMach: number;
  impactAngleDeg: number;
  trajectory: TrajectoryPoint[];
  phases: PhaseBreakdown[];
  userMach: number;
}

export interface PhaseBreakdown {
  phase: FlightPhase;
  startTime: number;
  endTime: number;
  startAltitudeKm: number;
  endAltitudeKm: number;
  avgVelocityMach: number;
  distanceCoveredKm: number;
}

export interface InterceptionResult {
  canIntercept: boolean;
  probability: number;
  probabilityWithSalvo: number;
  salvoSize: number;
  interceptPoint: TrajectoryPoint | null;
  interceptTimeS: number;
  interceptAltitudeKm: number;
  interceptDistanceKm: number;
  timeToReactS: number;
  engagementWindowS: number;
  targetSpeedAtInterceptMach: number;
  reasons: string[];
  analysis: InterceptionAnalysis;
}

export interface InterceptionAnalysis {
  speedFeasible: boolean;
  altitudeFeasible: boolean;
  rangeFeasible: boolean;
  timeFeasible: boolean;
  maxTargetSpeedMach: number;
  targetSpeedMach: number;
  interceptAltitudeKm: number;
  altitudeRange: [number, number];
  interceptRangeKm: number;
  rangeLimit: [number, number];
  availableTimeS: number;
  requiredTimeS: number;
}

export interface SimulationInput {
  missile: MissileConfig;
  mach: number;
  launchCoords: Coordinates;
  targetCoords: Coordinates;
  defense: DefenseSystem | null;
  defenseCoords: Coordinates | null;
}

export interface FormulaStep {
  name: string;
  formula: string;
  variables: Record<string, string>;
  result: string;
  unit: string;
  description: string;
}
