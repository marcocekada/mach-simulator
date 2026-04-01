'use client';

import { TrajectoryPoint } from '@/lib/types';
import { useRef, useEffect, useCallback } from 'react';

interface Props {
  trajectory: TrajectoryPoint[];
}

export default function VelocityChart({ trajectory }: Props) {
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

    const maxTime = Math.max(...trajectory.map((p) => p.time));
    const maxMach = Math.max(...trajectory.map((p) => p.velocityMach)) * 1.1;

    const scaleX = (t: number) => pad.left + (t / maxTime) * plotW;
    const scaleY = (m: number) => pad.top + plotH - (m / maxMach) * plotH;

    // Grid
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 0.5;

    for (let i = 0; i <= 5; i++) {
      const y = pad.top + (i / 5) * plotH;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(W - pad.right, y);
      ctx.stroke();

      const machVal = maxMach * (1 - i / 5);
      ctx.fillStyle = '#4a4a6a';
      ctx.font = '10px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`M${machVal.toFixed(1)}`, pad.left - 5, y + 3);
    }

    for (let i = 0; i <= 6; i++) {
      const x = pad.left + (i / 6) * plotW;
      ctx.beginPath();
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, pad.top + plotH);
      ctx.stroke();

      const timeVal = maxTime * (i / 6);
      ctx.fillStyle = '#4a4a6a';
      ctx.font = '10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${timeVal.toFixed(0)}s`, x, pad.top + plotH + 15);
    }

    // Axes
    ctx.fillStyle = '#6a6a8a';
    ctx.font = '11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Time (s)', W / 2, H - 5);

    ctx.save();
    ctx.translate(12, H / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Velocity (Mach)', 0, 0);
    ctx.restore();

    // Mach 1 line
    ctx.strokeStyle = '#3a5a3a';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pad.left, scaleY(1));
    ctx.lineTo(W - pad.right, scaleY(1));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#5a7a5a';
    ctx.font = '9px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('Mach 1 (sound barrier)', pad.left + 5, scaleY(1) - 5);

    // Mach 5 line (hypersonic threshold)
    if (maxMach > 5) {
      ctx.strokeStyle = '#5a3a3a';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pad.left, scaleY(5));
      ctx.lineTo(W - pad.right, scaleY(5));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#7a5a5a';
      ctx.font = '9px monospace';
      ctx.fillText('Mach 5 (hypersonic threshold)', pad.left + 5, scaleY(5) - 5);
    }

    // Velocity curve
    ctx.shadowColor = '#00ccff';
    ctx.shadowBlur = 6;
    ctx.lineWidth = 2;

    const gradient = ctx.createLinearGradient(pad.left, pad.top + plotH, pad.left, pad.top);
    gradient.addColorStop(0, '#00ccff');
    gradient.addColorStop(0.5, '#ffcc00');
    gradient.addColorStop(1, '#ff3333');
    ctx.strokeStyle = gradient;

    ctx.beginPath();
    for (let i = 0; i < trajectory.length; i++) {
      const p = trajectory[i];
      const x = scaleX(p.time);
      const y = scaleY(p.velocityMach);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Area under curve
    ctx.globalAlpha = 0.08;
    ctx.beginPath();
    ctx.moveTo(scaleX(trajectory[0].time), scaleY(0));
    for (const p of trajectory) {
      ctx.lineTo(scaleX(p.time), scaleY(p.velocityMach));
    }
    ctx.lineTo(scaleX(trajectory[trajectory.length - 1].time), scaleY(0));
    ctx.closePath();
    ctx.fillStyle = '#00ccff';
    ctx.fill();
    ctx.globalAlpha = 1;

    // Title
    ctx.fillStyle = '#8a8aaa';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('VELOCITY PROFILE', pad.left, 18);
  }, [trajectory]);

  useEffect(() => {
    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [draw]);

  return (
    <div className="bg-gray-900/80 border border-cyan-900/50 rounded-lg p-2">
      <canvas ref={canvasRef} className="w-full" style={{ height: '250px' }} />
    </div>
  );
}
