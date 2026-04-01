// ============================================================
// MACH SIMULATOR - Interception Analysis Engine
// ============================================================
// Computes feasibility and probability of intercepting
// a missile with a given defense system.
// ============================================================

import {
  TrajectoryPoint,
  DefenseSystem,
  Coordinates,
  InterceptionResult,
  InterceptionAnalysis,
} from './types';
import { haversineDistance } from './physics';

/**
 * Analyzes the possibility of intercepting a missile
 * given its trajectory and a defense system.
 *
 * The analysis considers:
 *
 * 1. ENGAGEMENT WINDOW
 *    The missile must be within the system's operational envelope:
 *    - Within range (min <= d <= max)
 *    - Within altitude band (min_alt <= h <= max_alt)
 *    - At interceptable speed (v_target <= v_max_target)
 *
 * 2. REACTION TIME
 *    The system requires time for:
 *    - Detection and tracking (radar)
 *    - Fire solution computation
 *    - Interceptor launch
 *    t_react = t_detection + t_tracking + t_launch
 *
 * 3. PROBABILITY OF INTERCEPT (Pk)
 *    Single-shot kill probability:
 *    Pk_single = Pk_base * f_speed * f_altitude * f_maneuver
 *
 *    With salvo of N interceptors:
 *    Pk_salvo = 1 - (1 - Pk_single)^N
 *
 * 4. CORRECTIVE FACTORS
 *    - f_speed: penalty as target approaches speed limit
 *    - f_altitude: penalty at envelope edges
 *    - f_maneuver: penalty for maneuvering targets (hypersonic)
 */
export function analyzeInterception(
  trajectory: TrajectoryPoint[],
  defense: DefenseSystem,
  defenseCoords: Coordinates,
  missileType: 'hypersonic' | 'ballistic'
): InterceptionResult {
  const reasons: string[] = [];

  const engageablePoints: TrajectoryPoint[] = [];
  let bestInterceptPoint: TrajectoryPoint | null = null;
  let bestInterceptScore = -1;

  for (const point of trajectory) {
    if (point.phase === 'impact') continue;

    const distFromDefense = haversineDistance(
      { lat: point.lat, lon: point.lon },
      defenseCoords
    );

    const inRange =
      distFromDefense >= defense.minInterceptRangeKm &&
      distFromDefense <= defense.maxInterceptRangeKm;

    const inAltitude =
      point.altitudeKm >= defense.minInterceptAltitudeKm &&
      point.altitudeKm <= defense.maxInterceptAltitudeKm;

    const speedOk = point.velocityMach <= defense.maxTargetSpeedMach;

    if (inRange && inAltitude && speedOk) {
      engageablePoints.push(point);

      const rangeFactor =
        1 -
        Math.abs(
          distFromDefense -
            (defense.maxInterceptRangeKm + defense.minInterceptRangeKm) / 2
        ) /
          ((defense.maxInterceptRangeKm - defense.minInterceptRangeKm) / 2);

      const altFactor =
        1 -
        Math.abs(
          point.altitudeKm -
            (defense.maxInterceptAltitudeKm + defense.minInterceptAltitudeKm) /
              2
        ) /
          ((defense.maxInterceptAltitudeKm - defense.minInterceptAltitudeKm) /
            2);

      const speedFactor = 1 - point.velocityMach / defense.maxTargetSpeedMach;

      const score = rangeFactor * 0.3 + altFactor * 0.3 + speedFactor * 0.4;

      if (score > bestInterceptScore) {
        bestInterceptScore = score;
        bestInterceptPoint = point;
      }
    }
  }

  if (engageablePoints.length === 0 || !bestInterceptPoint) {
    const analysis = buildAnalysis(trajectory, defense, defenseCoords, null);
    reasons.push('No trajectory point within system envelope');

    if (!analysis.speedFeasible) {
      reasons.push(
        `Target speed (Mach ${analysis.targetSpeedMach.toFixed(1)}) exceeds system limit (Mach ${analysis.maxTargetSpeedMach})`
      );
    }
    if (!analysis.altitudeFeasible) {
      reasons.push(
        `Trajectory altitude outside envelope (${analysis.altitudeRange[0]}-${analysis.altitudeRange[1]} km)`
      );
    }
    if (!analysis.rangeFeasible) {
      reasons.push(
        `Distance out of range (limits: ${analysis.rangeLimit[0]}-${analysis.rangeLimit[1]} km)`
      );
    }

    return {
      canIntercept: false,
      probability: 0,
      probabilityWithSalvo: 0,
      salvoSize: 0,
      interceptPoint: null,
      interceptTimeS: 0,
      interceptAltitudeKm: 0,
      interceptDistanceKm: 0,
      timeToReactS: defense.reactionTimeS,
      engagementWindowS: 0,
      targetSpeedAtInterceptMach: 0,
      reasons,
      analysis,
    };
  }

  const firstEngageable = engageablePoints[0];
  const lastEngageable = engageablePoints[engageablePoints.length - 1];
  const engagementWindowS = lastEngageable.time - firstEngageable.time;

  const timeFeasible = engagementWindowS > defense.reactionTimeS;

  if (!timeFeasible) {
    reasons.push(
      `Engagement window (${engagementWindowS.toFixed(1)}s) shorter than reaction time (${defense.reactionTimeS}s)`
    );
  }

  const distAtIntercept = haversineDistance(
    { lat: bestInterceptPoint.lat, lon: bestInterceptPoint.lon },
    defenseCoords
  );

  // Speed factor: exponential penalty approaching limit
  const speedRatio =
    bestInterceptPoint.velocityMach / defense.maxTargetSpeedMach;
  const fSpeed = Math.max(0, 1 - Math.pow(speedRatio, 3));

  // Altitude factor: penalty at edges
  const altMid =
    (defense.maxInterceptAltitudeKm + defense.minInterceptAltitudeKm) / 2;
  const altHalfRange =
    (defense.maxInterceptAltitudeKm - defense.minInterceptAltitudeKm) / 2;
  const altDeviation =
    Math.abs(bestInterceptPoint.altitudeKm - altMid) / altHalfRange;
  const fAltitude = Math.max(0, 1 - Math.pow(altDeviation, 2));

  // Maneuverability factor: hypersonics harder to intercept
  const fManeuver = missileType === 'hypersonic' ? 0.6 : 0.85;

  // Time window factor
  const fTime = timeFeasible
    ? Math.min(1, engagementWindowS / (defense.reactionTimeS * 3))
    : 0;

  // Single-shot Pk
  const pkSingle =
    defense.pkSingleShot * fSpeed * fAltitude * fManeuver * fTime;

  // Salvo size
  const salvoSize = Math.min(
    defense.interceptorsReady,
    Math.ceil(3 / Math.max(0.01, pkSingle))
  );

  // Pk with salvo: Pk_salvo = 1 - (1 - Pk_single)^N
  const pkSalvo = 1 - Math.pow(1 - pkSingle, salvoSize);

  const canIntercept = pkSingle > 0.05 && timeFeasible;

  if (canIntercept) {
    reasons.push(
      `Interception possible at ${distAtIntercept.toFixed(1)} km from system`
    );
    reasons.push(
      `Engagement window: ${engagementWindowS.toFixed(1)} seconds`
    );
    reasons.push(
      `Single-shot Pk: ${(pkSingle * 100).toFixed(1)}% (factors: spd=${fSpeed.toFixed(2)}, alt=${fAltitude.toFixed(2)}, man=${fManeuver.toFixed(2)}, time=${fTime.toFixed(2)})`
    );
    if (salvoSize > 1) {
      reasons.push(
        `With salvo of ${salvoSize} interceptors: Pk = ${(pkSalvo * 100).toFixed(1)}%`
      );
    }
  } else {
    if (pkSingle <= 0.05) {
      reasons.push(
        `Probability too low (Pk = ${(pkSingle * 100).toFixed(1)}%)`
      );
    }
  }

  const analysis = buildAnalysis(
    trajectory,
    defense,
    defenseCoords,
    bestInterceptPoint
  );

  return {
    canIntercept,
    probability: pkSingle,
    probabilityWithSalvo: pkSalvo,
    salvoSize,
    interceptPoint: bestInterceptPoint,
    interceptTimeS: bestInterceptPoint.time,
    interceptAltitudeKm: bestInterceptPoint.altitudeKm,
    interceptDistanceKm: distAtIntercept,
    timeToReactS: defense.reactionTimeS,
    engagementWindowS,
    targetSpeedAtInterceptMach: bestInterceptPoint.velocityMach,
    reasons,
    analysis,
  };
}

function buildAnalysis(
  trajectory: TrajectoryPoint[],
  defense: DefenseSystem,
  defenseCoords: Coordinates,
  interceptPoint: TrajectoryPoint | null
): InterceptionAnalysis {
  let minDistPoint = trajectory[0];
  let minDist = Infinity;

  for (const p of trajectory) {
    const d = haversineDistance({ lat: p.lat, lon: p.lon }, defenseCoords);
    if (d < minDist) {
      minDist = d;
      minDistPoint = p;
    }
  }

  const targetSpeed = interceptPoint
    ? interceptPoint.velocityMach
    : minDistPoint.velocityMach;
  const interceptAlt = interceptPoint
    ? interceptPoint.altitudeKm
    : minDistPoint.altitudeKm;

  return {
    speedFeasible: targetSpeed <= defense.maxTargetSpeedMach,
    altitudeFeasible:
      interceptAlt >= defense.minInterceptAltitudeKm &&
      interceptAlt <= defense.maxInterceptAltitudeKm,
    rangeFeasible:
      minDist >= defense.minInterceptRangeKm &&
      minDist <= defense.maxInterceptRangeKm,
    timeFeasible: true,
    maxTargetSpeedMach: defense.maxTargetSpeedMach,
    targetSpeedMach: targetSpeed,
    interceptAltitudeKm: interceptAlt,
    altitudeRange: [defense.minInterceptAltitudeKm, defense.maxInterceptAltitudeKm],
    interceptRangeKm: minDist,
    rangeLimit: [defense.minInterceptRangeKm, defense.maxInterceptRangeKm],
    availableTimeS: 0,
    requiredTimeS: defense.reactionTimeS,
  };
}

/**
 * Generates interception formula steps for display.
 */
export function generateInterceptionFormulaSteps(
  result: InterceptionResult,
  defense: DefenseSystem
): { name: string; formula: string; result: string; description: string }[] {
  const steps = [];

  steps.push({
    name: 'Engagement Window',
    formula: 'W = t_last - t_first (points within envelope)',
    result: `${result.engagementWindowS.toFixed(1)} s`,
    description: 'Time available to engage the target',
  });

  steps.push({
    name: 'System Reaction Time',
    formula: 't_react = t_detect + t_track + t_launch',
    result: `${defense.reactionTimeS} s`,
    description: 'Time from detection to interceptor launch',
  });

  if (result.interceptPoint) {
    steps.push({
      name: 'Single-Shot Probability',
      formula: 'Pk = Pk_base * f_speed * f_alt * f_maneuver * f_time',
      result: `${(result.probability * 100).toFixed(1)}%`,
      description: `Pk_base=${defense.pkSingleShot}, corrective factors applied`,
    });

    steps.push({
      name: 'Salvo Probability',
      formula: `Pk_salvo = 1 - (1 - Pk)^N, N = ${result.salvoSize}`,
      result: `${(result.probabilityWithSalvo * 100).toFixed(1)}%`,
      description: `With ${result.salvoSize} interceptors launched simultaneously`,
    });
  }

  return steps;
}
