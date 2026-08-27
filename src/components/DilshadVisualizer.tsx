import React, { useEffect, useRef } from 'react';
import { SessionState, AuraTheme } from '../types';
import { AudioStreamer } from '../services/audioStreamer';

interface DilshadVisualizerProps {
  state: SessionState;
  userVolume: number;
  assistantVolume: number;
  theme: AuraTheme;
  streamer: AudioStreamer | null;
}

export const DilshadVisualizer: React.FC<DilshadVisualizerProps> = ({
  state,
  userVolume,
  assistantVolume,
  theme,
  streamer,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameId = useRef<number | null>(null);
  const phaseRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.offsetWidth * window.devicePixelRatio);
    let height = (canvas.height = canvas.offsetHeight * window.devicePixelRatio);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      height = canvas.height = canvas.offsetHeight * window.devicePixelRatio;
    };

    window.addEventListener('resize', handleResize);

    const render = () => {
      phaseRef.current += 0.025;
      const phase = phaseRef.current;

      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;
      const baseRadius = Math.min(width, height) * 0.24;

      // Extract frequency data from streamer if speaking
      let freqData: Uint8Array | null = null;
      if (state === 'speaking' && streamer) {
        freqData = streamer.getAnalyserData();
      }

      // Calculate dynamic energy level
      let energy = 0.08;
      if (state === 'listening') {
        energy = Math.max(0.15, userVolume * 2.0);
      } else if (state === 'speaking') {
        energy = Math.max(0.25, assistantVolume * 2.5);
      } else if (state === 'connecting') {
        energy = 0.4 + Math.sin(phase * 4) * 0.2;
      }

      // 1. Outer Holographic JARVIS Ambient Nebula Field
      const ambientGlow = ctx.createRadialGradient(
        centerX,
        centerY,
        baseRadius * 0.1,
        centerX,
        centerY,
        baseRadius * (2.2 + energy * 0.8)
      );
      ambientGlow.addColorStop(0, 'rgba(16, 185, 129, 0.55)');
      ambientGlow.addColorStop(0.35, 'rgba(52, 211, 153, 0.25)');
      ambientGlow.addColorStop(0.65, 'rgba(6, 182, 212, 0.12)');
      ambientGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = ambientGlow;
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius * (2.4 + energy * 0.6), 0, Math.PI * 2);
      ctx.fill();

      // 2. Iron Man Arc Reactor Outer Segmented Solenoid Ring (10 Coils)
      const solenoidCount = 10;
      const solenoidRadius = baseRadius * (1.18 + energy * 0.08);

      ctx.save();
      for (let s = 0; s < solenoidCount; s++) {
        const angle = (s / solenoidCount) * Math.PI * 2 + phase * 0.15;
        const coilWidth = 0.14; // in radians
        const startA = angle - coilWidth / 2;
        const endA = angle + coilWidth / 2;

        const innerR = solenoidRadius * 0.88;
        const outerR = solenoidRadius * 1.06;

        ctx.beginPath();
        ctx.arc(centerX, centerY, outerR, startA, endA);
        ctx.arc(centerX, centerY, innerR, endA, startA, true);
        ctx.closePath();

        const coilGlow = ctx.createRadialGradient(
          centerX + Math.cos(angle) * solenoidRadius,
          centerY + Math.sin(angle) * solenoidRadius,
          2,
          centerX + Math.cos(angle) * solenoidRadius,
          centerY + Math.sin(angle) * solenoidRadius,
          outerR - innerR
        );
        coilGlow.addColorStop(0, '#6ee7b7');
        coilGlow.addColorStop(0.5, '#10b981');
        coilGlow.addColorStop(1, '#064e3b');

        ctx.fillStyle = coilGlow;
        ctx.strokeStyle = 'rgba(110, 231, 183, 0.8)';
        ctx.lineWidth = 1.5;
        ctx.shadowColor = '#34d399';
        ctx.shadowBlur = 12 + energy * 15;
        ctx.fill();
        ctx.stroke();

        // Solenoid Copper Wire Core Lines
        const midR = (innerR + outerR) / 2;
        ctx.beginPath();
        ctx.arc(centerX, centerY, midR, startA + 0.02, endA - 0.02);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();

      // 3. Concentric Rotating HUD Degree & Radar Ticks
      // Outer Degree Tick Ring
      ctx.save();
      const tickCount = 36;
      const tickRadius = baseRadius * 1.34;
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
      ctx.lineWidth = 1;
      for (let t = 0; t < tickCount; t++) {
        const a = (t / tickCount) * Math.PI * 2 + phase * 0.05;
        const isMajor = t % 9 === 0;
        const len = isMajor ? 12 : 5;
        const x1 = centerX + Math.cos(a) * tickRadius;
        const y1 = centerY + Math.sin(a) * tickRadius;
        const x2 = centerX + Math.cos(a) * (tickRadius + len);
        const y2 = centerY + Math.sin(a) * (tickRadius + len);

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = isMajor ? '#34d399' : 'rgba(52, 211, 153, 0.4)';
        ctx.lineWidth = isMajor ? 2 : 1;
        ctx.stroke();
      }
      ctx.restore();

      // Counter-rotating HUD telemetry segment
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius * 1.45, -phase * 0.4, -phase * 0.4 + Math.PI * 0.6);
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 10;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius * 1.45, -phase * 0.4 + Math.PI, -phase * 0.4 + Math.PI * 1.5);
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();

      // 4. Audio Reactive Spectrum Rays / Plasma Spikes
      const rayCount = 48;
      ctx.save();
      for (let i = 0; i < rayCount; i++) {
        const a = (i / rayCount) * Math.PI * 2;
        let val = 0.15;
        if (freqData && freqData.length > 0) {
          const idx = Math.floor((i / rayCount) * (freqData.length / 2));
          val = (freqData[idx] || 0) / 255;
        } else {
          val = 0.2 + Math.sin(phase * 3 + i * 0.5) * 0.15 * (energy * 3);
        }

        const rStart = baseRadius * 0.85;
        const rEnd = baseRadius * (0.95 + val * 0.45 * (1 + energy));

        const sx = centerX + Math.cos(a) * rStart;
        const sy = centerY + Math.sin(a) * rStart;
        const ex = centerX + Math.cos(a) * rEnd;
        const ey = centerY + Math.sin(a) * rEnd;

        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.strokeStyle = `rgba(110, 231, 183, ${0.4 + val * 0.6})`;
        ctx.lineWidth = 2;
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 8;
        ctx.stroke();
      }
      ctx.restore();

      // 5. Arc Reactor Internal Glowing Core (White-Hot Center & Emerald Corona)
      const corePulse = Math.sin(phase * 3) * 0.04;
      const coreRadius = baseRadius * (0.72 + corePulse + energy * 0.28);

      const coreGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        coreRadius * 0.1,
        centerX,
        centerY,
        coreRadius
      );
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.25, '#6ee7b7');
      coreGrad.addColorStop(0.55, '#10b981');
      coreGrad.addColorStop(0.85, '#047857');
      coreGrad.addColorStop(1, '#022c22');

      ctx.save();
      ctx.shadowColor = '#34d399';
      ctx.shadowBlur = 35 + energy * 40;
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, coreRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 6. Geometric Hexagonal / Triangular Energy Lattice inside Core
      const latticeSides = 6;
      ctx.save();
      ctx.beginPath();
      for (let l = 0; l <= latticeSides; l++) {
        const la = (l / latticeSides) * Math.PI * 2 + phase * 0.3;
        const lx = centerX + Math.cos(la) * (coreRadius * 0.65);
        const ly = centerY + Math.sin(la) * (coreRadius * 0.65);
        if (l === 0) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 10;
      ctx.stroke();

      // Inner Star Lines
      for (let l = 0; l < latticeSides; l++) {
        const la = (l / latticeSides) * Math.PI * 2 + phase * 0.3;
        const lx = centerX + Math.cos(la) * (coreRadius * 0.65);
        const ly = centerY + Math.sin(la) * (coreRadius * 0.65);
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(lx, ly);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();

      // 7. Central White-Hot Energy Point (Pure Arc Reactor Spark)
      ctx.save();
      const sparkGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        baseRadius * (0.22 + energy * 0.15)
      );
      sparkGrad.addColorStop(0, '#ffffff');
      sparkGrad.addColorStop(0.4, 'rgba(255, 255, 255, 0.9)');
      sparkGrad.addColorStop(0.8, 'rgba(110, 231, 183, 0.4)');
      sparkGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = sparkGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 8. Holographic Orbiting Diagnostics Nodes
      const nodes = [
        { angle: phase * 1.5, rMult: 1.25, size: 3.5, color: '#34d399' },
        { angle: -phase * 1.2 + 2, rMult: 1.38, size: 3.0, color: '#22d3ee' },
        { angle: phase * 0.9 + 4, rMult: 1.52, size: 4.0, color: '#6ee7b7' },
      ];

      for (const node of nodes) {
        const nx = centerX + Math.cos(node.angle) * (baseRadius * node.rMult);
        const ny = centerY + Math.sin(node.angle) * (baseRadius * node.rMult);

        ctx.save();
        ctx.shadowColor = node.color;
        ctx.shadowBlur = 10;
        ctx.fillStyle = node.color;
        ctx.beginPath();
        ctx.arc(nx, ny, node.size + energy * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animationFrameId.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [state, userVolume, assistantVolume, theme, streamer]);

  return (
    <div className="relative flex items-center justify-center w-full max-w-[340px] sm:max-w-[400px] aspect-square mx-auto">
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        style={{ touchAction: 'none' }}
      />
    </div>
  );
};
