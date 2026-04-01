// ============================================================
// MACH SIMULATOR - Physics & Mathematics Engine
// ============================================================
// All physics formulas and mathematical models used for
// missile trajectory simulation.
// ============================================================

import {
  Coordinates,
  TrajectoryPoint,
  FlightPhase,
  FormulaStep,
} from './types';

// Physical constants
const R_EARTH = 6371; // km
const SPEED_OF_SOUND = 343; // m/s at sea level (ISA)
const G = 9.80665; // m/s²
const RHO_0 = 1.225; // kg/m³ air density at sea level
const H_SCALE = 8500; // m atmospheric scale height
const CD_BALLISTIC = 0.15; // ballistic drag coefficient
const CD_HYPERSONIC = 0.05; // hypersonic drag coefficient
const A_REF = 0.5; // m² reference area

// ============================================================
// 1. GREAT-CIRCLE DISTANCE (Haversine Formula)
// ============================================================
/**
 * Computes the great-circle distance between two points on Earth.
 *
 * Haversine Formula:
 *   a = sin²(Δφ/2) + cos(φ₁) · cos(φ₂) · sin²(Δλ/2)
 *   c = 2 · atan2(√a, √(1-a))
 *   d = R · c
 *
 * where φ = latitude, λ = longitude, R = Earth radius
 */
export function haversineDistance(from: Coordinates, to: Coordinates): number {
  const φ1 = toRad(from.lat);
  const φ2 = toRad(to.lat);
  const Δφ = toRad(to.lat - from.lat);
  const Δλ = toRad(to.lon - from.lon);

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R_EARTH * c;
}

/**
 * Computes the initial bearing (azimuth) between two points.
 *
 * Formula:
 *   θ = atan2(sin(Δλ)·cos(φ₂), cos(φ₁)·sin(φ₂) - sin(φ₁)·cos(φ₂)·cos(Δλ))
 */
export function initialBearing(from: Coordinates, to: Coordinates): number {
  const φ1 = toRad(from.lat);
  const φ2 = toRad(to.lat);
  const Δλ = toRad(to.lon - from.lon);

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) -
    Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

/**
 * Computes an intermediate point along the great circle.
 *
 * Given a starting point, bearing and distance:
 *   φ₂ = asin(sin(φ₁)·cos(d/R) + cos(φ₁)·sin(d/R)·cos(θ))
 *   λ₂ = λ₁ + atan2(sin(θ)·sin(d/R)·cos(φ₁), cos(d/R) - sin(φ₁)·sin(φ₂))
 */
export function intermediatePoint(
  from: Coordinates,
  bearing: number,
  distanceKm: number
): Coordinates {
  const φ1 = toRad(from.lat);
  const λ1 = toRad(from.lon);
  const θ = toRad(bearing);
  const δ = distanceKm / R_EARTH;

  const φ2 = Math.asin(
    Math.sin(φ1) * Math.cos(δ) + Math.cos(φ1) * Math.sin(δ) * Math.cos(θ)
  );
  const λ2 =
    λ1 +
    Math.atan2(
      Math.sin(θ) * Math.sin(δ) * Math.cos(φ1),
      Math.cos(δ) - Math.sin(φ1) * Math.sin(φ2)
    );

  return { lat: toDeg(φ2), lon: toDeg(λ2) };
}

// ============================================================
// 2. ATMOSPHERIC MODEL
// ============================================================
/**
 * Atmospheric density as a function of altitude.
 * Simplified exponential model:
 *   ρ(h) = ρ₀ · exp(-h / H)
 *
 * where ρ₀ = 1.225 kg/m³, H = 8.5 km
 */
export function atmosphericDensity(altitudeKm: number): number {
  const h = Math.max(0, altitudeKm) * 1000;
  return RHO_0 * Math.exp(-h / H_SCALE);
}

/**
 * Speed of sound as a function of altitude (simplified ISA model).
 * Below 11 km: T = 288.15 - 6.5·h (tropospheric lapse rate)
 * Above 11 km: T ≈ 216.65 K (stratospheric isotherm)
 *
 * c = √(γ · R · T), with γ = 1.4, R = 287 J/(kg·K)
 */
export function speedOfSoundAtAltitude(altitudeKm: number): number {
  let T: number;
  if (altitudeKm <= 11) {
    T = 288.15 - 6.5 * altitudeKm;
  } else if (altitudeKm <= 20) {
    T = 216.65;
  } else if (altitudeKm <= 32) {
    T = 216.65 + 1.0 * (altitudeKm - 20);
  } else {
    T = 228.65 + 2.8 * (altitudeKm - 32);
  }
  T = Math.max(T, 180);
  return Math.sqrt(1.4 * 287 * T);
}

// ============================================================
// 3. AERODYNAMIC FORCES
// ============================================================
/**
 * Dynamic pressure:
 *   q = 0.5 · ρ · v²
 *
 * Drag force:
 *   F_d = q · C_d · A
 *
 * where C_d = drag coefficient, A = reference area
 */
export function dynamicPressure(
  velocityMs: number,
  altitudeKm: number
): number {
  const rho = atmosphericDensity(altitudeKm);
  return 0.5 * rho * velocityMs * velocityMs;
}

export function dragForce(
  velocityMs: number,
  altitudeKm: number,
  cd: number = CD_BALLISTIC,
  area: number = A_REF
): number {
  const q = dynamicPressure(velocityMs, altitudeKm);
  return q * cd * area;
}

/**
 * Drag deceleration:
 *   a_drag = F_d / m = (0.5 · ρ · v² · C_d · A) / m
 */
export function dragDeceleration(
  velocityMs: number,
  altitudeKm: number,
  massKg: number,
  cd: number = CD_BALLISTIC,
  area: number = A_REF
): number {
  const fd = dragForce(velocityMs, altitudeKm, cd, area);
  return fd / massKg;
}

// ============================================================
// 4. BALLISTIC TRAJECTORY
// ============================================================
/**
 * Computes the apogee of a ballistic trajectory.
 *
 * For a ballistic missile, apogee depends on range:
 *   - SRBM (< 1000 km): apogee ≈ 0.4 × range (lofted trajectory)
 *   - MRBM (1000-3000 km): apogee ≈ 0.5 × range
 *   - ICBM (> 5500 km): apogee ≈ 0.25 × range (minimum energy trajectory)
 *
 * Optimal launch angle for max range in vacuum is 45°.
 * With atmosphere and Earth rotation, typically 30-40°.
 *
 * Apogee (vacuum):
 *   H = (v₀² · sin²(θ)) / (2·g)
 *
 * Total flight time:
 *   T = 2·v₀·sin(θ) / g
 */
export function ballisticApogee(
  rangeKm: number,
  maxAltKm: number,
  apogeeFactor: number
): number {
  return Math.min(rangeKm * apogeeFactor, maxAltKm);
}

/**
 * Computes the launch velocity required to achieve a given range.
 *
 * Range formula (vacuum, flat Earth):
 *   R = v₀² · sin(2θ) / g
 *   v₀ = √(R · g / sin(2θ))
 *
 * For large distances (spherical Earth):
 *   R_ground = R_earth · α
 *   where α = angle subtended at Earth's center
 */
export function requiredLaunchVelocity(
  rangeKm: number,
  launchAngleDeg: number
): number {
  const rangeM = rangeKm * 1000;
  const theta = toRad(launchAngleDeg);
  return Math.sqrt((rangeM * G) / Math.sin(2 * theta));
}

/**
 * Generates the ballistic trajectory point by point.
 *
 * Phases:
 *   1. Boost: acceleration from launch to burnout
 *   2. Ascent/Midcourse: inertial flight to apogee
 *   3. Descent/Terminal: reentry and terminal phase
 */
export function generateBallisticTrajectory(
  launchCoords: Coordinates,
  targetCoords: Coordinates,
  machNumber: number,
  maxAltKm: number,
  apogeeFactor: number,
  burnTimeS: number,
  warheadKg: number,
  numPoints: number = 500
): TrajectoryPoint[] {
  const totalDistance = haversineDistance(launchCoords, targetCoords);
  const bearing = initialBearing(launchCoords, targetCoords);
  const apogee = ballisticApogee(totalDistance, maxAltKm, apogeeFactor);
  const maxVelocityMs = machNumber * SPEED_OF_SOUND;

  // Compute launch angle from range and apogee
  // tan(θ) = 4·H / R (parabolic approximation)
  const launchAngle = Math.atan2(4 * apogee, totalDistance) * (180 / Math.PI);

  // Estimated total flight time
  // T ≈ distance / average horizontal velocity
  const avgHorizontalV = maxVelocityMs * Math.cos(toRad(launchAngle)) * 0.85;
  const totalFlightTime = (totalDistance * 1000) / avgHorizontalV;

  const boostEndTime = burnTimeS;
  const midcourseEndTime = totalFlightTime * 0.5;
  const terminalStartTime = totalFlightTime * 0.85;

  const points: TrajectoryPoint[] = [];

  for (let i = 0; i <= numPoints; i++) {
    const fraction = i / numPoints;
    const time = fraction * totalFlightTime;
    const distFromLaunch = fraction * totalDistance;

    const pos = intermediatePoint(launchCoords, bearing, distFromLaunch);

    // Altitude profile (parabola)
    // h(f) = 4·H·f·(1-f) where f = path fraction
    const altitudeKm = 4 * apogee * fraction * (1 - fraction);

    let velocityMach: number;
    let phase: FlightPhase;

    if (time <= boostEndTime) {
      // Boost phase: progressive acceleration
      phase = 'boost';
      const boostFraction = time / boostEndTime;
      velocityMach = machNumber * 0.2 + machNumber * 0.8 * boostFraction;
    } else if (time <= midcourseEndTime) {
      // Midcourse phase: near-constant velocity, slight gravity loss
      phase = 'midcourse';
      velocityMach = machNumber * 0.95;
    } else if (time <= terminalStartTime) {
      // Descent: gravitational acceleration
      phase = 'midcourse';
      const descentFrac =
        (time - midcourseEndTime) / (terminalStartTime - midcourseEndTime);
      velocityMach = machNumber * 0.95 + machNumber * 0.15 * descentFrac;
    } else {
      // Terminal phase: high speed + atmospheric drag
      phase = 'terminal';
      const termFrac =
        (time - terminalStartTime) / (totalFlightTime - terminalStartTime);
      velocityMach = machNumber * 1.1 * (1 - 0.15 * termFrac);
    }

    if (i === numPoints) {
      phase = 'impact';
      velocityMach = machNumber * 0.9;
    }

    const velocityMs = velocityMach * speedOfSoundAtAltitude(altitudeKm);
    const velocityKmh = velocityMs * 3.6;
    const rho = atmosphericDensity(altitudeKm);
    const q = dynamicPressure(velocityMs, altitudeKm) / 1000; // kPa
    const fd = dragForce(velocityMs, altitudeKm, CD_BALLISTIC);

    points.push({
      time: Math.round(time),
      lat: pos.lat,
      lon: pos.lon,
      altitudeKm: Math.max(0, altitudeKm),
      velocityMach,
      velocityMs,
      velocityKmh,
      distanceFromLaunchKm: distFromLaunch,
      distanceToTargetKm: totalDistance - distFromLaunch,
      phase,
      dynamicPressureKPa: q,
      dragForceN: fd,
      airDensity: rho,
    });
  }

  return points;
}

// ============================================================
// 5. HYPERSONIC TRAJECTORY
// ============================================================
/**
 * Generates a hypersonic missile trajectory (cruise/glide).
 *
 * Hypersonic missiles fly within the atmosphere at relatively low
 * altitude compared to ballistic, with near-horizontal trajectory.
 *
 * Phases:
 *   1. Boost: climb to cruise altitude
 *   2. Cruise/Glide: constant-altitude flight or glide
 *   3. Terminal: dive toward target
 *
 * Velocity profile includes:
 *   - Acceleration during boost (scramjet/rocket)
 *   - Sustained speed in cruise (scramjet)
 *   - Possible evasive maneuvers (altitude/heading changes)
 */
export function generateHypersonicTrajectory(
  launchCoords: Coordinates,
  targetCoords: Coordinates,
  machNumber: number,
  cruiseAltKm: number,
  maxAltKm: number,
  warheadKg: number,
  numPoints: number = 500
): TrajectoryPoint[] {
  const totalDistance = haversineDistance(launchCoords, targetCoords);
  const bearing = initialBearing(launchCoords, targetCoords);

  // Hypersonic flight time
  const cruiseSpeedMs = machNumber * speedOfSoundAtAltitude(cruiseAltKm);
  const boostTime = 90; // ~60-120 seconds
  const boostDistance = (0.5 * cruiseSpeedMs * boostTime) / 1000; // km
  const cruiseDistance = totalDistance - boostDistance - 50; // 50 km terminal phase
  const cruiseTime = (Math.max(0, cruiseDistance) * 1000) / cruiseSpeedMs;
  const terminalTime = (50 * 1000) / (cruiseSpeedMs * 1.1);
  const totalFlightTime = boostTime + cruiseTime + terminalTime;

  const points: TrajectoryPoint[] = [];

  for (let i = 0; i <= numPoints; i++) {
    const fraction = i / numPoints;
    const time = fraction * totalFlightTime;
    const distFromLaunch = fraction * totalDistance;

    const pos = intermediatePoint(launchCoords, bearing, distFromLaunch);

    let altitudeKm: number;
    let velocityMach: number;
    let phase: FlightPhase;

    if (time <= boostTime) {
      // Boost: climb to cruise altitude
      phase = 'boost';
      const boostFrac = time / boostTime;
      altitudeKm = cruiseAltKm * easeInOut(boostFrac);
      velocityMach = machNumber * 0.3 + machNumber * 0.7 * easeInOut(boostFrac);
    } else if (time <= boostTime + cruiseTime) {
      // Cruise: near-horizontal flight with skip-glide oscillations
      phase = 'cruise';
      const cruiseFrac = (time - boostTime) / cruiseTime;
      const waveAmplitude = cruiseAltKm * 0.15;
      const waveFreq = 3; // number of oscillations
      altitudeKm =
        cruiseAltKm +
        waveAmplitude * Math.sin(cruiseFrac * waveFreq * 2 * Math.PI);
      velocityMach =
        machNumber * (0.95 + 0.05 * Math.sin(cruiseFrac * 4 * Math.PI));
    } else {
      // Terminal: dive toward target
      phase = 'terminal';
      const termFrac = (time - boostTime - cruiseTime) / terminalTime;
      altitudeKm = cruiseAltKm * (1 - easeInOut(termFrac));
      velocityMach = machNumber * (1.0 + 0.15 * termFrac);
    }

    if (i === numPoints) {
      phase = 'impact';
      altitudeKm = 0;
      velocityMach = machNumber * 1.1;
    }

    const localSoundSpeed = speedOfSoundAtAltitude(altitudeKm);
    const velocityMs = velocityMach * localSoundSpeed;
    const velocityKmh = velocityMs * 3.6;
    const rho = atmosphericDensity(altitudeKm);
    const q = dynamicPressure(velocityMs, altitudeKm) / 1000;
    const fd = dragForce(velocityMs, altitudeKm, CD_HYPERSONIC);

    points.push({
      time: Math.round(time),
      lat: pos.lat,
      lon: pos.lon,
      altitudeKm: Math.max(0, altitudeKm),
      velocityMach,
      velocityMs,
      velocityKmh,
      distanceFromLaunchKm: distFromLaunch,
      distanceToTargetKm: totalDistance - distFromLaunch,
      phase,
      dynamicPressureKPa: q,
      dragForceN: fd,
      airDensity: rho,
    });
  }

  return points;
}

// ============================================================
// 6. FORMULA STEPS GENERATION (for display)
// ============================================================
export function generateFormulaSteps(
  launchCoords: Coordinates,
  targetCoords: Coordinates,
  machNumber: number,
  missileType: 'hypersonic' | 'ballistic',
  cruiseAltKm: number,
  maxAltKm: number,
  apogeeFactor: number
): FormulaStep[] {
  const steps: FormulaStep[] = [];
  const distance = haversineDistance(launchCoords, targetCoords);
  const bear = initialBearing(launchCoords, targetCoords);

  // Step 1: Haversine
  steps.push({
    name: 'Great-Circle Distance (Haversine)',
    formula:
      'd = R * 2 * atan2(sqrt(a), sqrt(1-a)), where a = sin^2(dLat/2) + cos(lat1)*cos(lat2)*sin^2(dLon/2)',
    variables: {
      'lat1': `${launchCoords.lat.toFixed(4)}deg`,
      'lon1': `${launchCoords.lon.toFixed(4)}deg`,
      'lat2': `${targetCoords.lat.toFixed(4)}deg`,
      'lon2': `${targetCoords.lon.toFixed(4)}deg`,
      R: '6371 km',
    },
    result: distance.toFixed(2),
    unit: 'km',
    description:
      'Great-circle distance on the Earth surface between launch and target',
  });

  // Step 2: Bearing
  steps.push({
    name: 'Initial Bearing (Azimuth)',
    formula:
      'theta = atan2(sin(dLon)*cos(lat2), cos(lat1)*sin(lat2) - sin(lat1)*cos(lat2)*cos(dLon))',
    variables: {
      'dLon': `${(targetCoords.lon - launchCoords.lon).toFixed(4)}deg`,
      'lat1': `${launchCoords.lat.toFixed(4)}deg`,
      'lat2': `${targetCoords.lat.toFixed(4)}deg`,
    },
    result: bear.toFixed(2),
    unit: 'deg',
    description: 'Initial flight direction from launch point to target',
  });

  // Step 3: Velocity
  const vMs = machNumber * SPEED_OF_SOUND;
  const vKmh = vMs * 3.6;
  steps.push({
    name: 'Mach Velocity Conversion',
    formula: 'v = M * c0, where c0 = 343 m/s (speed of sound ISA)',
    variables: {
      M: machNumber.toString(),
      'c0': '343 m/s',
    },
    result: `${vMs.toFixed(1)} m/s = ${vKmh.toFixed(1)} km/h`,
    unit: 'm/s',
    description: `Missile velocity at Mach ${machNumber}`,
  });

  if (missileType === 'ballistic') {
    const apogee = ballisticApogee(distance, maxAltKm, apogeeFactor);
    const launchAngle =
      Math.atan2(4 * apogee, distance) * (180 / Math.PI);

    steps.push({
      name: 'Ballistic Trajectory Apogee',
      formula: 'H_apogee = min(R * f_apogee, H_max)',
      variables: {
        R: `${distance.toFixed(1)} km`,
        f_apogee: apogeeFactor.toFixed(2),
        H_max: `${maxAltKm} km`,
      },
      result: apogee.toFixed(1),
      unit: 'km',
      description: 'Maximum altitude reached during flight',
    });

    steps.push({
      name: 'Launch Angle',
      formula: 'theta_launch = atan(4*H / R)',
      variables: {
        H: `${apogee.toFixed(1)} km`,
        R: `${distance.toFixed(1)} km`,
      },
      result: launchAngle.toFixed(2),
      unit: 'deg',
      description: 'Elevation angle at launch',
    });

    const avgHoriz = vMs * Math.cos(toRad(launchAngle)) * 0.85;
    const flightTime = (distance * 1000) / avgHoriz;
    steps.push({
      name: 'Estimated Flight Time',
      formula:
        'T = d / (v * cos(theta) * eta), where eta = 0.85 (efficiency factor)',
      variables: {
        d: `${(distance * 1000).toFixed(0)} m`,
        v: `${vMs.toFixed(1)} m/s`,
        'theta': `${launchAngle.toFixed(2)}deg`,
        'eta': '0.85',
      },
      result: `${flightTime.toFixed(1)} s = ${(flightTime / 60).toFixed(2)} min`,
      unit: 's',
      description: 'Total flight time from launch to impact',
    });
  } else {
    const cruiseSpeed = machNumber * speedOfSoundAtAltitude(cruiseAltKm);
    steps.push({
      name: 'Cruise Speed at Altitude',
      formula: 'v_cruise = M * c(h), where c(h) = sqrt(gamma*R*T(h))',
      variables: {
        M: machNumber.toString(),
        h: `${cruiseAltKm} km`,
        'c(h)': `${speedOfSoundAtAltitude(cruiseAltKm).toFixed(1)} m/s`,
      },
      result: `${cruiseSpeed.toFixed(1)} m/s = ${(cruiseSpeed * 3.6).toFixed(1)} km/h`,
      unit: 'm/s',
      description: `Effective velocity at cruise altitude of ${cruiseAltKm} km`,
    });

    const flightTime = (distance * 1000) / (cruiseSpeed * 0.9);
    steps.push({
      name: 'Estimated Flight Time',
      formula: 'T = d / (v_cruise * 0.9)',
      variables: {
        d: `${(distance * 1000).toFixed(0)} m`,
        v_cruise: `${cruiseSpeed.toFixed(1)} m/s`,
      },
      result: `${flightTime.toFixed(1)} s = ${(flightTime / 60).toFixed(2)} min`,
      unit: 's',
      description:
        'Flight time (with 0.9 factor for boost and terminal phases)',
    });

    const qCruise = dynamicPressure(cruiseSpeed, cruiseAltKm);
    steps.push({
      name: 'Cruise Dynamic Pressure',
      formula: 'q = 0.5 * rho(h) * v^2',
      variables: {
        'rho(h)': `${atmosphericDensity(cruiseAltKm).toExponential(3)} kg/m^3`,
        v: `${cruiseSpeed.toFixed(1)} m/s`,
      },
      result: `${(qCruise / 1000).toFixed(2)} kPa`,
      unit: 'kPa',
      description: 'Dynamic pressure experienced at cruise altitude',
    });
  }

  const altForDensity =
    missileType === 'hypersonic'
      ? cruiseAltKm
      : ballisticApogee(distance, maxAltKm, apogeeFactor);
  steps.push({
    name: 'Atmospheric Density',
    formula: 'rho(h) = rho0 * exp(-h / H)',
    variables: {
      'rho0': '1.225 kg/m^3',
      h: `${altForDensity.toFixed(1)} km`,
      H: '8.5 km',
    },
    result: `${atmosphericDensity(altForDensity).toExponential(4)} kg/m^3`,
    unit: 'kg/m^3',
    description: `Air density at ${altForDensity.toFixed(1)} km altitude`,
  });

  return steps;
}

// ============================================================
// UTILITY
// ============================================================
function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}
