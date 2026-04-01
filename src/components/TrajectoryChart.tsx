'use client';

import { TrajectoryPoint } from '@/lib/types';
import { useRef, useEffect, useCallback } from 'react';

interface Props {
  trajectory: TrajectoryPoint[];
  missileType: 'hypersonic' | 'ballistic';
  interceptPointTime: number | null;
}

export default function TrajectoryChart({
  trajectory,
  missileType,
  interceptPointTime,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || trajectory.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const W = rect.width;
    const H = rect.height;
    const pad = { top: 30, right: 20, bottom: 40, left: 60 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, W, H);

    const maxDist = Math.max(...trajectory.map((p) => p.distanceFromLaunchKm));
    const maxAlt = Math.max(...trajectory.map((p) => p.altitudeKm)) * 1.15;

    const scaleX = (d: number) => pad.left + (d / maxDist) * plotW;
    const scaleY = (a: number) => pad.top + plotH - (a / maxAlt) * plotH;

    // Grid
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 0.5;
    const gridLinesY = 6;
    const gridLinesX = 8;

    for (let i = 0; i <= gridLinesY; i++) {
      const y = pad.top + (i / gridLinesY) * plotH;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(W - pad.right, y);
      ctx.stroke();

      const altVal = maxAlt * (1 - i / gridLinesY);
      ctx.fillStyle = '#4a4a6a';
      ctx.font = '10px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${altVal.toFixed(0)} km`, pad.left - 5, y + 3);
    }

    for (let i = 0; i <= gridLinesX; i++) {
      const x = pad.left + (i / gridLinesX) * plotW;
      ctx.beginPath();
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, pad.top + plotH);
      ctx.stroke();

      const distVal = maxDist * (i / gridLinesX);
      ctx.fillStyle = '#4a4a6a';
      ctx.font = '10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${distVal.toFixed(0)}`, x, pad.top + plotH + 15);
    }

    // Axis labels
    ctx.fillStyle = '#6a6a8a';
    ctx.font = '11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Distance (km)', W / 2, H - 5);

    ctx.save();
    ctx.translate(12, H / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Altitude (km)', 0, 0);
    ctx.restore();

    // Ground line
    ctx.strokeStyle = '#2a4a2a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad.left, scaleY(0));
    ctx.lineTo(W - pad.right, scaleY(0));
    ctx.stroke();

    // Karman line (100 km)
    if (maxAlt > 100) {
      ctx.strokeStyle = '#3a3a5a';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(pad.left, scaleY(100));
      ctx.lineTo(W - pad.right, scaleY(100));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#5a5a7a';
      ctx.font = '9px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('Karman Line (100 km)', pad.left + 5, scaleY(100) - 5);
    }

    // Phase colors
    const phaseColors: Record<string, string> = {
      boost: '#ff6600',
      ascent: '#ff9900',
      midcourse: '#ffcc00',
      cruise: '#00ccff',
      glide: '#00ff88',
      terminal: '#ff0044',
      impact: '#ff0000',
    };

    // Draw trajectory with glow
    ctx.shadowColor = missileType === 'hypersonic' ? '#ff3333' : '#ff9900';
    ctx.shadowBlur = 8;
    ctx.lineWidth = 2.5;
    ctx.beginPath();

    for (let i = 0; i < trajectory.length; i++) {
      const p = trajectory[i];
      const x = scaleX(p.distanceFromLaunchKm);
      const y = scaleY(p.altitudeKm);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    const gradient = ctx.createLinearGradient(pad.left, 0, W - pad.right, 0);
    if (missileType === 'ballistic') {
      gradient.addColorStop(0, '#ff6600');
      gradient.addColorStop(0.2, '#ff9900');
      gradient.addColorStop(0.5, '#ffcc00');
      gradient.addColorStop(0.85, '#ff6600');
      gradient.addColorStop(1, '#ff0044');
    } else {
      gradient.addColorStop(0, '#ff6600');
      gradient.addColorStop(0.15, '#00ccff');
      gradient.addColorStop(0.85, '#00ccff');
      gradient.addColorStop(1, '#ff0044');
    }
    ctx.strokeStyle = gradient;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Phase markers
    let lastPhase = '';
    for (let i = 0; i < trajectory.length; i += Math.floor(trajectory.length / 30)) {
      const p = trajectory[i];
      if (p.phase !== lastPhase) {
        lastPhase = p.phase;
        const x = scaleX(p.distanceFromLaunchKm);
        const y = scaleY(p.altitudeKm);

        ctx.fillStyle = phaseColors[p.phase] || '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = phaseColors[p.phase] || '#ffffff';
        ctx.font = '9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(p.phase.toUpperCase(), x, y - 8);
      }
    }

    // Launch point
    const launchX = scaleX(0);
    const launchY = scaleY(0);
    ctx.fillStyle = '#ff3333';
    ctx.beginPath();
    ctx.arc(launchX, launchY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('LAUNCH', launchX + 8, launchY - 5);

    // Impact point
    const impactX = scaleX(maxDist);
    const impactY = scaleY(0);
    ctx.fillStyle = '#ff0044';
    ctx.beginPath();
    ctx.arc(impactX, impactY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('IMPACT', impactX - 8, impactY - 5);

    // Intercept point
    if (interceptPointTime !== null) {
      const ip = trajectory.find((p) => p.time === interceptPointTime);
      if (ip) {
        const ix = scaleX(ip.distanceFromLaunchKm);
        const iy = scaleY(ip.altitudeKm);

        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(ix, iy, 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ix - 18, iy);
        ctx.lineTo(ix + 18, iy);
        ctx.moveTo(ix, iy - 18);
        ctx.lineTo(ix, iy + 18);
        ctx.stroke();

        ctx.fillStyle = '#00ff88';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('INTERCEPT', ix, iy - 20);
        ctx.font = '9px monospace';
        ctx.fillText(`${ip.altitudeKm.toFixed(1)} km | M${ip.velocityMach.toFixed(1)}`, ix, iy + 25);
      }
    }

    // Title
    ctx.fillStyle = '#8a8aaa';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      `${missileType === 'hypersonic' ? 'HYPERSONIC' : 'BALLISTIC'} TRAJECTORY PROFILE`,
      pad.left,
      18
    );
  }, [trajectory, missileType, interceptPointTime]);

  useEffect(() => {
    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [draw]);

  return (
    <div className="bg-gray-900/80 border border-cyan-900/50 rounded-lg p-2">
      <canvas ref={canvasRef} className="w-full" style={{ height: '320px' }} />
    </div>
  );
}
