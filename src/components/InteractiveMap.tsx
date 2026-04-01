'use client';

import { useEffect, useRef, useState } from 'react';
import { Coordinates, TrajectoryPoint } from '@/lib/types';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export type MapPlacementMode = 'launch' | 'target' | 'defense' | null;

interface Props {
  launchCoords: Coordinates;
  targetCoords: Coordinates;
  defenseCoords: Coordinates | null;
  trajectory: TrajectoryPoint[];
  interceptPoint: TrajectoryPoint | null;
  placementMode: MapPlacementMode;
  onPlacePoint: (coords: Coordinates) => void;
  hasDefense: boolean;
}

const LAUNCH_ICON = L.divIcon({
  className: '',
  html: `<div style="
    width:20px;height:20px;border-radius:50%;
    background:radial-gradient(circle,#ff3333 40%,#ff333366 100%);
    border:2px solid #ff6666;
    box-shadow:0 0 12px #ff333399;
  "></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const TARGET_ICON = L.divIcon({
  className: '',
  html: `<div style="
    width:20px;height:20px;border-radius:50%;
    background:radial-gradient(circle,#ff0044 40%,#ff004466 100%);
    border:2px solid #ff4477;
    box-shadow:0 0 12px #ff004499;
  "></div>
  <div style="
    position:absolute;top:-4px;left:-4px;width:28px;height:28px;
    border:1px solid #ff004466;border-radius:50%;
  "></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const DEFENSE_ICON = L.divIcon({
  className: '',
  html: `<div style="
    width:18px;height:18px;border-radius:4px;
    background:radial-gradient(circle,#00ff88 40%,#00ff8866 100%);
    border:2px solid #00ffaa;
    box-shadow:0 0 12px #00ff8899;
  "></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

const INTERCEPT_ICON = L.divIcon({
  className: '',
  html: `<div style="
    width:16px;height:16px;border-radius:50%;
    background:transparent;
    border:2px dashed #00ffaa;
    box-shadow:0 0 8px #00ffaa66;
  "></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

export default function InteractiveMap({
  launchCoords,
  targetCoords,
  defenseCoords,
  trajectory,
  interceptPoint,
  placementMode,
  onPlacePoint,
  hasDefense,
}: Props) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const launchMarkerRef = useRef<L.Marker | null>(null);
  const targetMarkerRef = useRef<L.Marker | null>(null);
  const defenseMarkerRef = useRef<L.Marker | null>(null);
  const interceptMarkerRef = useRef<L.Marker | null>(null);
  const trajectoryLineRef = useRef<L.Polyline | null>(null);
  const groundTrackRef = useRef<L.Polyline | null>(null);
  const defenseCircleRef = useRef<L.Circle | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [48, 25],
      zoom: 4,
      zoomControl: true,
      attributionControl: false,
    });

    // Dark tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(map);

    // Attribution in corner
    L.control.attribution({ position: 'bottomright', prefix: false })
      .addAttribution('CartoDB')
      .addTo(map);

    mapRef.current = map;
    setIsReady(true);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Handle map clicks for placement
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const handleClick = (e: L.LeafletMouseEvent) => {
      if (placementMode) {
        onPlacePoint({ lat: e.latlng.lat, lon: e.latlng.lng });
      }
    };

    map.on('click', handleClick);

    // Change cursor based on mode
    const container = map.getContainer();
    if (placementMode) {
      container.style.cursor = 'crosshair';
    } else {
      container.style.cursor = '';
    }

    return () => {
      map.off('click', handleClick);
      container.style.cursor = '';
    };
  }, [placementMode, onPlacePoint]);

  // Update launch marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isReady) return;

    if (launchMarkerRef.current) {
      launchMarkerRef.current.setLatLng([launchCoords.lat, launchCoords.lon]);
    } else {
      launchMarkerRef.current = L.marker([launchCoords.lat, launchCoords.lon], {
        icon: LAUNCH_ICON,
      })
        .bindTooltip('LAUNCH', {
          permanent: true,
          direction: 'top',
          offset: [0, -12],
          className: 'map-tooltip map-tooltip-launch',
        })
        .addTo(map);
    }
  }, [launchCoords, isReady]);

  // Update target marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isReady) return;

    if (targetMarkerRef.current) {
      targetMarkerRef.current.setLatLng([targetCoords.lat, targetCoords.lon]);
    } else {
      targetMarkerRef.current = L.marker([targetCoords.lat, targetCoords.lon], {
        icon: TARGET_ICON,
      })
        .bindTooltip('TARGET', {
          permanent: true,
          direction: 'top',
          offset: [0, -12],
          className: 'map-tooltip map-tooltip-target',
        })
        .addTo(map);
    }
  }, [targetCoords, isReady]);

  // Update defense marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isReady) return;

    if (defenseCoords && hasDefense) {
      if (defenseMarkerRef.current) {
        defenseMarkerRef.current.setLatLng([defenseCoords.lat, defenseCoords.lon]);
      } else {
        defenseMarkerRef.current = L.marker(
          [defenseCoords.lat, defenseCoords.lon],
          { icon: DEFENSE_ICON }
        )
          .bindTooltip('DEFENSE', {
            permanent: true,
            direction: 'top',
            offset: [0, -12],
            className: 'map-tooltip map-tooltip-defense',
          })
          .addTo(map);
      }

      // Defense range circle (indicative)
      if (defenseCircleRef.current) {
        defenseCircleRef.current.setLatLng([defenseCoords.lat, defenseCoords.lon]);
      } else {
        defenseCircleRef.current = L.circle(
          [defenseCoords.lat, defenseCoords.lon],
          {
            radius: 200000, // 200km indicative
            color: '#00ff8833',
            fillColor: '#00ff8808',
            fillOpacity: 0.1,
            weight: 1,
            dashArray: '5,5',
          }
        ).addTo(map);
      }
    } else {
      if (defenseMarkerRef.current) {
        defenseMarkerRef.current.remove();
        defenseMarkerRef.current = null;
      }
      if (defenseCircleRef.current) {
        defenseCircleRef.current.remove();
        defenseCircleRef.current = null;
      }
    }
  }, [defenseCoords, hasDefense, isReady]);

  // Update trajectory
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isReady) return;

    // Clear old
    if (trajectoryLineRef.current) {
      trajectoryLineRef.current.remove();
      trajectoryLineRef.current = null;
    }
    if (groundTrackRef.current) {
      groundTrackRef.current.remove();
      groundTrackRef.current = null;
    }

    if (trajectory.length > 0) {
      const latLngs: L.LatLngExpression[] = trajectory.map((p) => [p.lat, p.lon]);

      // Ground track (dashed)
      groundTrackRef.current = L.polyline(latLngs, {
        color: '#ff660066',
        weight: 1.5,
        dashArray: '6,6',
      }).addTo(map);

      // Main trajectory line
      trajectoryLineRef.current = L.polyline(latLngs, {
        color: '#ff6600',
        weight: 3,
        opacity: 0.9,
      }).addTo(map);
    }
  }, [trajectory, isReady]);

  // Update intercept marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isReady) return;

    if (interceptMarkerRef.current) {
      interceptMarkerRef.current.remove();
      interceptMarkerRef.current = null;
    }

    if (interceptPoint) {
      interceptMarkerRef.current = L.marker(
        [interceptPoint.lat, interceptPoint.lon],
        { icon: INTERCEPT_ICON }
      )
        .bindTooltip(
          `INTERCEPT<br/>Alt: ${interceptPoint.altitudeKm.toFixed(1)} km | M${interceptPoint.velocityMach.toFixed(1)}`,
          {
            permanent: true,
            direction: 'top',
            offset: [0, -10],
            className: 'map-tooltip map-tooltip-intercept',
          }
        )
        .addTo(map);
    }
  }, [interceptPoint, isReady]);

  // Fit bounds when coords change and no trajectory yet
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isReady) return;

    const bounds = L.latLngBounds([
      [launchCoords.lat, launchCoords.lon],
      [targetCoords.lat, targetCoords.lon],
    ]);

    if (defenseCoords && hasDefense) {
      bounds.extend([defenseCoords.lat, defenseCoords.lon]);
    }

    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 8 });
  }, [launchCoords, targetCoords, defenseCoords, hasDefense, isReady]);

  return (
    <div className="bg-gray-900/80 border border-cyan-900/50 rounded-lg overflow-hidden relative">
      {/* Placement mode indicator */}
      {placementMode && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[1000] px-4 py-2 rounded-lg bg-black/80 border border-cyan-500/50 backdrop-blur-sm">
          <span className="text-xs font-mono text-cyan-300 uppercase tracking-wider">
            Click on map to place{' '}
            <span
              className={
                placementMode === 'launch'
                  ? 'text-red-400'
                  : placementMode === 'target'
                    ? 'text-orange-400'
                    : 'text-green-400'
              }
            >
              {placementMode === 'launch'
                ? 'LAUNCH POINT'
                : placementMode === 'target'
                  ? 'TARGET'
                  : 'DEFENSE SYSTEM'}
            </span>
          </span>
        </div>
      )}

      <div ref={mapContainerRef} style={{ height: '400px', width: '100%' }} />

      {/* Map legend */}
      <div className="absolute bottom-2 left-2 z-[1000] p-2 rounded bg-black/70 backdrop-blur-sm border border-gray-700/50">
        <div className="flex flex-col gap-1 text-[10px] font-mono">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500 border border-red-400" />
            <span className="text-gray-400">Launch</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#ff0044] border border-[#ff4477]" />
            <span className="text-gray-400">Target</span>
          </div>
          {hasDefense && (
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-green-400 border border-green-300" />
              <span className="text-gray-400">Defense</span>
            </div>
          )}
          {trajectory.length > 0 && (
            <div className="flex items-center gap-2">
              <div className="w-5 h-0.5 bg-orange-500" />
              <span className="text-gray-400">Trajectory</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
