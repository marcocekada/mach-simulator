// ============================================================
// MACH SIMULATOR - Simulation Orchestrator
// ============================================================
// Coordina la generazione della traiettoria e l'analisi
// di intercettamento in un'unica simulazione.
// ============================================================

import {
  SimulationInput,
  SimulationResult,
  InterceptionResult,
  PhaseBreakdown,
  FormulaStep,
  TrajectoryPoint,
} from './types';
import {
  haversineDistance,
  generateBallisticTrajectory,
  generateHypersonicTrajectory,
  generateFormulaSteps,
} from './physics';
import { analyzeInterception, generateInterceptionFormulaSteps } from './interception';

export interface FullSimulationResult {
  simulation: SimulationResult;
  interception: InterceptionResult | null;
  formulaSteps: FormulaStep[];
  interceptionFormulaSteps: { name: string; formula: string; result: string; description: string }[];
}

export function runSimulation(input: SimulationInput): FullSimulationResult {
  const { missile, mach, launchCoords, targetCoords, defense, defenseCoords } = input;

  const totalDistance = haversineDistance(launchCoords, targetCoords);

  // Genera la traiettoria in base al tipo di missile
  let trajectory: TrajectoryPoint[];

  if (missile.type === 'ballistic') {
    trajectory = generateBallisticTrajectory(
      launchCoords,
      targetCoords,
      mach,
      missile.maxAltitudeKm,
      missile.apogeeFactorRange || 0.3,
      missile.burnTimeS || 120,
      missile.warheadKg
    );
  } else {
    trajectory = generateHypersonicTrajectory(
      launchCoords,
      targetCoords,
      mach,
      missile.cruiseAltitudeKm || 25,
      missile.maxAltitudeKm,
      missile.warheadKg
    );
  }

  // Calcola statistiche dalla traiettoria
  let maxAlt = 0;
  let maxVelocityMach = 0;
  let maxVelocityMs = 0;
  let maxVelocityKmh = 0;

  for (const point of trajectory) {
    if (point.altitudeKm > maxAlt) maxAlt = point.altitudeKm;
    if (point.velocityMach > maxVelocityMach) maxVelocityMach = point.velocityMach;
    if (point.velocityMs > maxVelocityMs) maxVelocityMs = point.velocityMs;
    if (point.velocityKmh > maxVelocityKmh) maxVelocityKmh = point.velocityKmh;
  }

  const lastPoint = trajectory[trajectory.length - 1];
  const totalFlightTime = lastPoint.time;
  const impactVelocityMach = lastPoint.velocityMach;

  // Calcola angolo di impatto
  let impactAngle = 45; // default
  if (trajectory.length > 2) {
    const secondLast = trajectory[trajectory.length - 2];
    const dAlt = (secondLast.altitudeKm - lastPoint.altitudeKm) * 1000; // m
    const dDist = (lastPoint.distanceFromLaunchKm - secondLast.distanceFromLaunchKm) * 1000; // m
    if (dDist > 0) {
      impactAngle = Math.atan2(dAlt, dDist) * (180 / Math.PI);
    }
  }

  // Calcola breakdown per fase
  const phases = computePhaseBreakdown(trajectory);

  const simulation: SimulationResult = {
    missile,
    launchCoords,
    targetCoords,
    totalDistanceKm: totalDistance,
    totalFlightTimeS: totalFlightTime,
    maxAltitudeKm: maxAlt,
    maxVelocityMach,
    maxVelocityMs,
    maxVelocityKmh,
    impactVelocityMach,
    impactAngleDeg: impactAngle,
    trajectory,
    phases,
    userMach: mach,
  };

  // Genera formula steps
  const formulaSteps = generateFormulaSteps(
    launchCoords,
    targetCoords,
    mach,
    missile.type,
    missile.cruiseAltitudeKm || 25,
    missile.maxAltitudeKm,
    missile.apogeeFactorRange || 0.3
  );

  // Analisi intercettamento (se difesa selezionata)
  let interception: InterceptionResult | null = null;
  let interceptionFormulaSteps: { name: string; formula: string; result: string; description: string }[] = [];

  if (defense && defenseCoords) {
    interception = analyzeInterception(
      trajectory,
      defense,
      defenseCoords,
      missile.type
    );
    interceptionFormulaSteps = generateInterceptionFormulaSteps(
      interception,
      defense
    );
  }

  return {
    simulation,
    interception,
    formulaSteps,
    interceptionFormulaSteps,
  };
}

function computePhaseBreakdown(trajectory: TrajectoryPoint[]): PhaseBreakdown[] {
  const phases: PhaseBreakdown[] = [];
  let currentPhase = trajectory[0]?.phase;
  let phaseStart = trajectory[0];
  let velocitySum = 0;
  let count = 0;

  for (let i = 0; i < trajectory.length; i++) {
    const point = trajectory[i];

    if (point.phase !== currentPhase || i === trajectory.length - 1) {
      const phaseEnd = trajectory[i - 1] || point;
      phases.push({
        phase: currentPhase,
        startTime: phaseStart.time,
        endTime: phaseEnd.time,
        startAltitudeKm: phaseStart.altitudeKm,
        endAltitudeKm: phaseEnd.altitudeKm,
        avgVelocityMach: velocitySum / Math.max(1, count),
        distanceCoveredKm:
          phaseEnd.distanceFromLaunchKm - phaseStart.distanceFromLaunchKm,
      });

      currentPhase = point.phase;
      phaseStart = point;
      velocitySum = 0;
      count = 0;
    }

    velocitySum += point.velocityMach;
    count++;
  }

  return phases;
}
