import React, { useEffect, useRef } from 'react';
import { SessionState, AuraTheme } from '../types';
import { AudioStreamer } from '../services/audioStreamer';
import samAvatarPortrait from '../assets/images/sam_ai_avatar_portrait_1788182002362.jpg';

interface SamAvatarVisualizerProps {
  state: SessionState;
  userVolume: number;
  assistantVolume: number;
  theme: AuraTheme;
  streamer: AudioStreamer | null;
}

export const SamAvatarVisualizer: React.FC<SamAvatarVisualizerProps> = ({
  state,
  userVolume,
  assistantVolume,
  theme,
  streamer,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameId = useRef<number | null>(null);
  
  // Animation state tracking
  const phaseRef = useRef<number>(0);
  const blinkProgressRef = useRef<number>(0);
  const nextBlinkTimeRef = useRef<number>(Date.now() + 3000);
  const isBlinkingRef = useRef<boolean>(false);
  const mouthOpenRef = useRef<number>(0);
  const headTiltRef = useRef<number>(0);
  const scanlineYRef = useRef<number>(0);
  const avatarImgRef = useRef<HTMLImageElement | null>(null);

  // Preload image
  useEffect(() => {
    const img = new Image();
    img.src = samAvatarPortrait;
    img.onload = () => {
      avatarImgRef.current = img;
    };
  }, []);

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
      const now = Date.now();
      phaseRef.current += 0.028;
      const phase = phaseRef.current;

      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;
      // Responsive avatar radius
      const baseRadius = Math.min(width, height) * 0.32;

      // Extract frequency and time domain data if speaking
      let freqData: Uint8Array | null = null;
      let rawWave: Uint8Array | null = null;
      if (state === 'speaking' && streamer) {
        freqData = streamer.getAnalyserData();
        rawWave = streamer.getWaveformData();
      }

      // Dynamic energy level based on state
      let energy = 0.05;
      if (state === 'listening') {
        energy = Math.max(0.12, userVolume * 2.2);
      } else if (state === 'speaking') {
        energy = Math.max(0.2, assistantVolume * 2.6);
      } else if (state === 'connecting') {
        energy = 0.35 + Math.sin(phase * 3.5) * 0.15;
      }

      // Blink timing computation
      if (now > nextBlinkTimeRef.current && !isBlinkingRef.current) {
        isBlinkingRef.current = true;
        blinkProgressRef.current = 0;
      }

      if (isBlinkingRef.current) {
        blinkProgressRef.current += 0.12;
        if (blinkProgressRef.current >= Math.PI) {
          isBlinkingRef.current = false;
          blinkProgressRef.current = 0;
          nextBlinkTimeRef.current = now + 2800 + Math.random() * 3200;
        }
      }

      const blinkAmount = isBlinkingRef.current ? Math.sin(blinkProgressRef.current) : 0;

      // Smooth mouth lip-sync computation
      let targetMouth = 0;
      if (state === 'speaking') {
        // Compute active speech loudness and speech formants
        let speechSum = assistantVolume * 2.8;
        if (freqData && freqData.length > 0) {
          // Average low-mid frequencies typical for human vowel speech (150Hz - 1800Hz)
          let midSum = 0;
          const binsToCheck = Math.min(16, freqData.length);
          for (let i = 1; i < binsToCheck; i++) {
            midSum += freqData[i];
          }
          const freqIntensity = midSum / (binsToCheck * 255);
          speechSum = Math.max(speechSum, freqIntensity * 1.8);
        }
        targetMouth = Math.min(1.0, speechSum * 1.25);
      }
      // Damped interpolation for natural organic mouth articulation
      mouthOpenRef.current += (targetMouth - mouthOpenRef.current) * 0.35;
      const currentMouth = mouthOpenRef.current;

      // Subtle natural breathing & head micro-movement
      const breathScale = 1.0 + Math.sin(phase * 0.9) * 0.012 + (state === 'speaking' ? currentMouth * 0.015 : 0);
      const breathY = Math.sin(phase * 0.9) * (baseRadius * 0.015);
      
      // Target head tilt based on state
      let targetTilt = Math.sin(phase * 0.4) * 0.012;
      if (state === 'listening') {
        targetTilt = 0.02 + Math.sin(phase * 0.6) * 0.015;
      } else if (state === 'speaking') {
        targetTilt = Math.sin(phase * 1.8) * 0.02 + (currentMouth > 0.3 ? 0.01 : -0.01);
      }
      headTiltRef.current += (targetTilt - headTiltRef.current) * 0.1;
      const currentTilt = headTiltRef.current;

      // ==========================================
      // 1. BEHIND AVATAR: Holographic Ambient Aurora & Nebula
      // ==========================================
      const ambientGlow = ctx.createRadialGradient(
        centerX,
        centerY,
        baseRadius * 0.2,
        centerX,
        centerY,
        baseRadius * (1.8 + energy * 0.6)
      );
      ambientGlow.addColorStop(0, 'rgba(16, 185, 129, 0.45)');
      ambientGlow.addColorStop(0.4, 'rgba(52, 211, 153, 0.2)');
      ambientGlow.addColorStop(0.7, 'rgba(6, 182, 212, 0.1)');
      ambientGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = ambientGlow;
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius * (1.8 + energy * 0.6), 0, Math.PI * 2);
      ctx.fill();

      // ==========================================
      // 2. BEHIND AVATAR: Concentric Rotating Holographic HUD Rings
      // ==========================================
      ctx.save();
      // Outer Segmented Radar Ring
      const outerRingR = baseRadius * 1.35;
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 12]);
      ctx.beginPath();
      ctx.arc(centerX, centerY, outerRingR, phase * 0.2, phase * 0.2 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Inner Counter-Rotating Hex Ring with Ticks
      const innerRingR = baseRadius * 1.18;
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([12, 8, 2, 8]);
      ctx.beginPath();
      ctx.arc(centerX, centerY, innerRingR, -phase * 0.3, -phase * 0.3 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Audio Reactive Equalizer Arc Bars around Avatar perimeter
      const barCount = 48;
      const eqBaseR = baseRadius * 1.08;
      for (let b = 0; b < barCount; b++) {
        const angle = (b / barCount) * Math.PI * 2 + phase * 0.1;
        let barHeight = 4;

        if (state === 'speaking' && freqData && freqData.length > 0) {
          const fIndex = Math.floor((b / barCount) * (freqData.length / 3));
          barHeight = 4 + (freqData[fIndex] / 255) * 28;
        } else if (state === 'listening') {
          barHeight = 4 + userVolume * 35 * Math.sin(phase * 4 + b * 0.5);
        } else {
          barHeight = 4 + Math.sin(phase * 2 + b * 0.3) * 3;
        }

        const x1 = centerX + Math.cos(angle) * eqBaseR;
        const y1 = centerY + Math.sin(angle) * eqBaseR;
        const x2 = centerX + Math.cos(angle) * (eqBaseR + barHeight);
        const y2 = centerY + Math.sin(angle) * (eqBaseR + barHeight);

        ctx.strokeStyle = state === 'speaking' ? 'rgba(52, 211, 153, 0.85)' : 'rgba(45, 212, 191, 0.5)';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();

      // ==========================================
      // 3. CENTRAL FEMALE AI AVATAR (Sam)
      // ==========================================
      ctx.save();
      // Apply Head Tilt & Breathing Physics
      ctx.translate(centerX, centerY + breathY);
      ctx.rotate(currentTilt);
      ctx.scale(breathScale, breathScale);

      // Create Circular Clipping Mask with Soft Feathering
      ctx.beginPath();
      ctx.arc(0, 0, baseRadius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      // Render Avatar Image
      if (avatarImgRef.current && avatarImgRef.current.complete) {
        ctx.drawImage(
          avatarImgRef.current,
          -baseRadius * 1.15,
          -baseRadius * 1.15,
          baseRadius * 2.3,
          baseRadius * 2.3
        );
      } else {
        // Fallback Dark Hologram Gradient if loading
        const fallbackGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, baseRadius);
        fallbackGrad.addColorStop(0, '#064e3b');
        fallbackGrad.addColorStop(1, '#021a12');
        ctx.fillStyle = fallbackGrad;
        ctx.fill();
      }

      // ==========================================
      // 4. DYNAMIC ANIMATED FACIAL MORPHS (Lips & Eyes)
      // ==========================================
      
      // A. Natural Eyelid Blinking & Eye Micro-Saccades Morph
      if (blinkAmount > 0.02) {
        const eyeLeftX = -baseRadius * 0.16;
        const eyeRightX = baseRadius * 0.16;
        const eyeY = -baseRadius * 0.08;
        const eyeW = baseRadius * 0.135;
        const eyeH = baseRadius * 0.095 * Math.min(1.0, blinkAmount * 1.1);

        // Natural eyelid skin gradient
        const eyelidGrad = ctx.createLinearGradient(0, eyeY - eyeH, 0, eyeY + eyeH);
        eyelidGrad.addColorStop(0, 'rgba(12, 18, 28, 0.95)');
        eyelidGrad.addColorStop(0.5, 'rgba(28, 22, 26, 0.92)');
        eyelidGrad.addColorStop(1, 'rgba(8, 12, 20, 0.98)');

        ctx.fillStyle = eyelidGrad;
        // Left eye blink overlay
        ctx.beginPath();
        ctx.ellipse(eyeLeftX, eyeY, eyeW, eyeH, -0.04, 0, Math.PI * 2);
        ctx.fill();

        // Right eye blink overlay
        ctx.beginPath();
        ctx.ellipse(eyeRightX, eyeY, eyeW, eyeH, 0.04, 0, Math.PI * 2);
        ctx.fill();

        // Realistic curved upper eyelash line
        ctx.strokeStyle = 'rgba(6, 10, 18, 0.9)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(eyeLeftX - eyeW, eyeY);
        ctx.quadraticCurveTo(eyeLeftX, eyeY + eyeH * 0.5, eyeLeftX + eyeW, eyeY);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(eyeRightX - eyeW, eyeY);
        ctx.quadraticCurveTo(eyeRightX, eyeY + eyeH * 0.5, eyeRightX + eyeW, eyeY);
        ctx.stroke();
      }

      // B. Dynamic High-Definition Speech Lip-Sync & Jaw Articulation
      if (currentMouth > 0.05) {
        const mouthCenterX = 0;
        const mouthCenterY = baseRadius * 0.255;
        // Formant-adjusted width and opening
        const mouthHalfW = baseRadius * (0.125 + currentMouth * 0.035);
        const mouthOpenH = baseRadius * (0.015 + currentMouth * 0.085);

        // 1. Dark oral cavity depth with rich natural shading
        const mouthCavity = ctx.createRadialGradient(
          mouthCenterX,
          mouthCenterY + mouthOpenH * 0.2,
          1,
          mouthCenterX,
          mouthCenterY,
          mouthOpenH * 1.8
        );
        mouthCavity.addColorStop(0, 'rgba(22, 10, 16, 0.99)');
        mouthCavity.addColorStop(0.5, 'rgba(48, 18, 28, 0.96)');
        mouthCavity.addColorStop(0.85, 'rgba(20, 8, 14, 0.92)');
        mouthCavity.addColorStop(1, 'rgba(10, 8, 12, 0.85)');

        ctx.fillStyle = mouthCavity;
        ctx.beginPath();
        ctx.ellipse(mouthCenterX, mouthCenterY, mouthHalfW, mouthOpenH, 0, 0, Math.PI * 2);
        ctx.fill();

        // 2. Tongue contour (visible on deeper open vowels)
        if (currentMouth > 0.35) {
          ctx.fillStyle = 'rgba(180, 80, 95, 0.75)';
          ctx.beginPath();
          ctx.ellipse(
            mouthCenterX,
            mouthCenterY + mouthOpenH * 0.45,
            mouthHalfW * 0.55,
            mouthOpenH * 0.35,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }

        // 3. Upper teeth row highlight
        if (currentMouth > 0.18) {
          const teethW = mouthHalfW * 0.65;
          const teethH = mouthOpenH * 0.35;
          const teethGrad = ctx.createLinearGradient(0, mouthCenterY - mouthOpenH, 0, mouthCenterY);
          teethGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
          teethGrad.addColorStop(1, 'rgba(215, 215, 225, 0.75)');

          ctx.fillStyle = teethGrad;
          ctx.beginPath();
          ctx.ellipse(mouthCenterX, mouthCenterY - mouthOpenH * 0.4, teethW, teethH, 0, 0, Math.PI);
          ctx.fill();
        }

        // 4. Photorealistic upper and lower lip borders
        // Upper lip cupid's bow
        ctx.strokeStyle = 'rgba(185, 95, 110, 0.75)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(mouthCenterX - mouthHalfW * 1.05, mouthCenterY);
        ctx.quadraticCurveTo(
          mouthCenterX - mouthHalfW * 0.4,
          mouthCenterY - mouthOpenH * 0.85,
          mouthCenterX,
          mouthCenterY - mouthOpenH * 0.6
        );
        ctx.quadraticCurveTo(
          mouthCenterX + mouthHalfW * 0.4,
          mouthCenterY - mouthOpenH * 0.85,
          mouthCenterX + mouthHalfW * 1.05,
          mouthCenterY
        );
        ctx.stroke();

        // Lower lip curve
        ctx.strokeStyle = 'rgba(195, 105, 120, 0.65)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(mouthCenterX - mouthHalfW * 1.05, mouthCenterY);
        ctx.quadraticCurveTo(
          mouthCenterX,
          mouthCenterY + mouthOpenH * 1.15,
          mouthCenterX + mouthHalfW * 1.05,
          mouthCenterY
        );
        ctx.stroke();
      }

      // C. Holographic Scanline for Thinking / Connecting State
      if (state === 'connecting' || state === 'listening') {
        scanlineYRef.current = (scanlineYRef.current + 2.5) % (baseRadius * 2);
        const scanY = -baseRadius + scanlineYRef.current;

        const scanGrad = ctx.createLinearGradient(0, scanY - 15, 0, scanY + 15);
        scanGrad.addColorStop(0, 'rgba(52, 211, 153, 0)');
        scanGrad.addColorStop(0.5, 'rgba(52, 211, 153, 0.25)');
        scanGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');

        ctx.fillStyle = scanGrad;
        ctx.fillRect(-baseRadius, scanY - 15, baseRadius * 2, 30);
      }

      ctx.restore();

      // ==========================================
      // 5. FOREGROUND: Holographic Rim Ring & Status Halo
      // ==========================================
      ctx.save();
      // Outer Rim Glow Ring
      const rimRing = ctx.createRadialGradient(
        centerX,
        centerY,
        baseRadius * 0.95,
        centerX,
        centerY,
        baseRadius * 1.05
      );
      rimRing.addColorStop(0, 'rgba(52, 211, 153, 0.9)');
      rimRing.addColorStop(0.5, 'rgba(6, 182, 212, 0.7)');
      rimRing.addColorStop(1, 'rgba(16, 185, 129, 0)');

      ctx.strokeStyle = rimRing;
      ctx.lineWidth = 3.5 + energy * 3.0;
      ctx.shadowColor = state === 'speaking' ? '#34d399' : '#06b6d4';
      ctx.shadowBlur = 16 + energy * 20;
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Holographic HUD Arc Accents (Top & Bottom)
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.0;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius * 1.03, phase * 0.5, phase * 0.5 + 0.5);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius * 1.03, phase * 0.5 + Math.PI, phase * 0.5 + Math.PI + 0.5);
      ctx.stroke();

      ctx.restore();

      animationFrameId.current = requestAnimationFrame(render);
    };

    animationFrameId.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [state, userVolume, assistantVolume, theme, streamer]);

  return (
    <div className="relative flex items-center justify-center w-full aspect-square max-w-[290px] sm:max-w-[340px] md:max-w-[370px] mx-auto select-none">
      {/* Dynamic Ambient Backlight */}
      <div
        className={`absolute inset-0 rounded-full blur-3xl transition-opacity duration-700 pointer-events-none ${
          state === 'speaking'
            ? 'bg-emerald-500/25 opacity-100'
            : state === 'listening'
            ? 'bg-cyan-500/25 opacity-90'
            : state === 'connecting'
            ? 'bg-teal-500/20 opacity-80 animate-pulse'
            : 'bg-emerald-500/15 opacity-60'
        }`}
      />

      {/* Main 60FPS Reactive Avatar Canvas */}
      <canvas
        ref={canvasRef}
        className="relative z-10 w-full h-full object-contain"
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
};
