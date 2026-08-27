import React from 'react';
import { AuraTheme } from '../types';
import { motion } from 'motion/react';

interface CyberBackgroundProps {
  theme: AuraTheme;
}

export const CyberBackground: React.FC<CyberBackgroundProps> = ({ theme }) => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden select-none -z-10 bg-[#021f14]">
      {/* 1. Rich Tactical Cybernetic Green Gradient Layer */}
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{
          background:
            'radial-gradient(ellipse at 50% 32%, #0a4f35 0%, #063d28 35%, #032b1b 65%, #021a10 100%)',
        }}
      />

      {/* 2. Secondary Glowing Emerald/Jade Matrix Plasma Waves */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.6, 0.85, 0.6],
        }}
        transition={{
          duration: 9,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[950px] h-[750px] rounded-full blur-[120px] pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(16, 185, 129, 0.55) 0%, rgba(5, 150, 105, 0.35) 45%, rgba(6, 78, 59, 0.2) 70%, transparent 85%)',
        }}
      />

      {/* 3. Luminous Cyan-Emerald HUD Plasma Bloom */}
      <motion.div
        animate={{
          scale: [1.15, 1, 1.15],
          opacity: [0.4, 0.65, 0.4],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute bottom-12 right-1/4 w-[750px] h-[550px] rounded-full blur-[130px] pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(52, 211, 153, 0.4) 0%, rgba(13, 148, 136, 0.28) 50%, transparent 80%)',
        }}
      />

      {/* 4. Tactical Sci-Fi Green Matrix Grid (Visibly Green & Crisp) */}
      <div
        className="absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage: `
            linear-gradient(to right, #10b981 1.2px, transparent 1.2px),
            linear-gradient(to bottom, #10b981 1.2px, transparent 1.2px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Fine Isometric Matrix Dots */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20px 20px, #34d399 1.5px, transparent 0)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* 5. Sweeping Laser Holographic Radar Sweep */}
      <motion.div
        animate={{
          top: ['-10%', '110%'],
          opacity: [0, 0.75, 0],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: 'linear',
        }}
        className="absolute left-0 right-0 h-[2.5px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_20px_#34d399,0_0_35px_#10b981]"
      />

      {/* 6. Arc Reactor Rotating HUD Telemetry Rings */}
      <div className="absolute inset-0 flex items-center justify-center">
        {/* Outermost Segmented HUD Degree Ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 180, repeat: Infinity, ease: 'linear' }}
          className="w-[700px] h-[700px] sm:w-[960px] sm:h-[960px] rounded-full border border-emerald-400/30 border-dashed relative shadow-[0_0_40px_rgba(16,185,129,0.15)]"
        >
          {/* Degree Markers */}
          <span className="absolute top-2 left-1/2 -translate-x-1/2 text-[9px] font-mono font-bold text-emerald-300 tracking-widest drop-shadow-[0_0_6px_#34d399]">
            000° // NORTH
          </span>
          <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[9px] font-mono font-bold text-emerald-300 tracking-widest drop-shadow-[0_0_6px_#34d399]">
            180° // SOUTH
          </span>
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[9px] font-mono font-bold text-emerald-300 tracking-widest -rotate-90 drop-shadow-[0_0_6px_#34d399]">
            270° // WEST
          </span>
          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-mono font-bold text-emerald-300 tracking-widest rotate-90 drop-shadow-[0_0_6px_#34d399]">
            090° // EAST
          </span>
        </motion.div>

        {/* Middle Tactical Reactor Ring (Counter-rotating) */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 110, repeat: Infinity, ease: 'linear' }}
          className="absolute w-[520px] h-[520px] sm:w-[740px] sm:h-[740px] rounded-full border-2 border-emerald-400/35 border-dotted"
          style={{
            boxShadow: `0 0 60px rgba(16, 185, 129, 0.35), inset 0 0 50px rgba(52, 211, 153, 0.2)`,
          }}
        />

        {/* Inner Arc Segment (Fast Clockwise) */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
          className="absolute w-[380px] h-[380px] sm:w-[540px] sm:h-[540px] rounded-full border-t-2 border-r-2 border-b border-l-0 border-emerald-300/60 shadow-[0_0_30px_rgba(52,211,153,0.5)]"
        />

        {/* Target Reticle Crosshairs */}
        <div className="absolute w-[650px] sm:w-[900px] h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />
        <div className="absolute h-[650px] sm:h-[900px] w-[1.5px] bg-gradient-to-b from-transparent via-emerald-400/40 to-transparent" />
      </div>

      {/* 7. Tactical Sci-Fi Corner Brackets */}
      {/* Top-Left Bracket */}
      <div className="absolute top-4 left-4 sm:top-6 sm:left-6 flex flex-col gap-1 text-[10px] font-mono text-emerald-300">
        <div className="w-14 sm:w-20 h-4 border-t-2 border-l-2 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.7)]" />
        <div className="flex items-center gap-1.5 pl-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
          <span className="font-bold tracking-widest text-emerald-200 drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]">DILSHAD.OS // MK-85</span>
        </div>
        <span className="text-[9px] text-emerald-400/80 pl-1 tracking-wider">
          TARGET: 34.0259°N 118.7798°W
        </span>
      </div>

      {/* Top-Right Bracket */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 flex flex-col items-end gap-1 text-[10px] font-mono text-emerald-300">
        <div className="w-14 sm:w-20 h-4 border-t-2 border-r-2 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.7)]" />
        <div className="flex items-center gap-1.5 pr-1">
          <span className="font-bold tracking-widest text-emerald-200 drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]">ARC CORE: 99.8%</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
        </div>
        <span className="text-[9px] text-emerald-400/80 pr-1 tracking-wider">
          FREQ: 24.0 KHZ // NOMINAL
        </span>
      </div>

      {/* Bottom-Left Bracket */}
      <div className="absolute bottom-16 left-4 sm:bottom-20 sm:left-6 hidden sm:flex flex-col gap-1 text-[10px] font-mono text-emerald-300">
        <span className="text-[9px] text-emerald-400/80 pl-1 tracking-wider">
          SYNAPSE: GEMINI 2.0 LIVE
        </span>
        <div className="flex items-center gap-1.5 pl-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shadow-[0_0_8px_#34d399]" />
          <span className="font-bold tracking-widest text-emerald-200 drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]">NEURAL LINK ACTIVE</span>
        </div>
        <div className="w-14 sm:w-20 h-4 border-b-2 border-l-2 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.7)]" />
      </div>

      {/* Bottom-Right Bracket */}
      <div className="absolute bottom-16 right-4 sm:bottom-20 sm:right-6 hidden sm:flex flex-col items-end gap-1 text-[10px] font-mono text-emerald-300">
        <span className="text-[9px] text-emerald-400/80 pr-1 tracking-wider">
          STARK PROTOCOL // V.CORE
        </span>
        <div className="flex items-center gap-1.5 pr-1">
          <span className="font-bold tracking-widest text-emerald-200 drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]">SYS.STATUS // OK</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
        </div>
        <div className="w-14 sm:w-20 h-4 border-b-2 border-r-2 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.7)]" />
      </div>

      {/* 8. Glowing Holographic Plasma Dust Particles */}
      <div className="absolute inset-0">
        <div className="absolute top-[18%] left-[22%] w-2 h-2 rounded-full bg-emerald-300 shadow-[0_0_12px_#34d399] animate-pulse" />
        <div
          className="absolute top-[28%] right-[25%] w-2.5 h-2.5 rounded-full bg-teal-300 shadow-[0_0_16px_#2dd4bf] animate-ping"
          style={{ animationDuration: '4s' }}
        />
        <div className="absolute top-[55%] left-[15%] w-2 h-2 rounded-full bg-green-400 shadow-[0_0_10px_#4ade80]" />
        <div
          className="absolute top-[65%] right-[18%] w-2 h-2 rounded-full bg-emerald-300 shadow-[0_0_14px_#34d399] animate-pulse"
          style={{ animationDuration: '3.5s' }}
        />
      </div>

      {/* Edge Vignette (Soft Forest Emerald Edge) */}
      <div className="absolute inset-0 bg-radial-[ellipse_at_center,transparent_45%,#01170d_95%]" />
    </div>
  );
};
