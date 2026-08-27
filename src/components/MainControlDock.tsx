import React from 'react';
import { SessionState, AuraTheme } from '../types';
import { Mic, MicOff, Sliders, History, Sparkles, VolumeX, PhoneOff, Radio, Zap } from 'lucide-react';
import { motion } from 'motion/react';

interface MainControlDockProps {
  state: SessionState;
  isMuted: boolean;
  theme: AuraTheme;
  userVolume: number;
  assistantVolume: number;
  onToggleConnect: () => void;
  onToggleMute: () => void;
  onInterrupt: () => void;
  onOpenSettings: () => void;
  onOpenHistory: () => void;
}

export const MainControlDock: React.FC<MainControlDockProps> = ({
  state,
  isMuted,
  theme,
  userVolume,
  assistantVolume,
  onToggleConnect,
  onToggleMute,
  onInterrupt,
  onOpenSettings,
  onOpenHistory,
}) => {
  const isConnected = state === 'listening' || state === 'speaking' || state === 'interrupted';
  const isConnecting = state === 'connecting';

  return (
    <div className="w-full max-w-2xl mx-auto px-4 flex flex-col items-center gap-3.5 z-20">
      {/* 1. Floating Iron Man / JARVIS HUD Status Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2.5 px-4 sm:px-6 py-1.5 rounded-full backdrop-blur-2xl bg-slate-950/75 border border-emerald-400/40 shadow-[0_4px_25px_rgba(16,185,129,0.35),inset_0_1px_1px_rgba(52,211,153,0.4)]"
      >
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
          <Radio className={`w-3.5 h-3.5 ${isConnected ? 'text-emerald-300 animate-pulse' : 'text-emerald-400/70'}`} />
        </div>
        <span className="text-[11px] sm:text-xs font-mono font-bold tracking-wider text-emerald-100 uppercase drop-shadow-[0_1px_8px_rgba(52,211,153,0.6)]">
          {isConnected
            ? 'DILSHAD ONLINE // VOICE STREAM ACTIVE'
            : isConnecting
            ? 'INITIALIZING QUANTUM LINK...'
            : 'VOICE COMMAND ACTIVE — SPEAK TO DILSHAD ANYTIME'}
        </span>
        <span className="hidden sm:inline text-[9px] font-mono text-emerald-400/60 px-1.5 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30">
          MK-85
        </span>
      </motion.div>

      {/* 2. Tactical Iron Man / Ultron HUD Control Chassis */}
      <div className="relative p-1 rounded-3xl sm:rounded-full bg-gradient-to-r from-emerald-500/40 via-teal-400/30 to-emerald-500/40 shadow-[0_15px_50px_rgba(0,25,12,0.85),0_0_30px_rgba(16,185,129,0.25)]">
        <div
          className="relative px-5 sm:px-8 py-3 rounded-[22px] sm:rounded-full backdrop-blur-3xl bg-slate-950/90 border border-emerald-400/30 flex items-center justify-center gap-3 sm:gap-6"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(16, 185, 129, 0.18) 0%, rgba(2, 18, 10, 0.95) 75%)',
          }}
        >
          {/* Subtle Top Glowing HUD Horizon Line */}
          <div className="absolute top-0 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent pointer-events-none" />

          {/* 1. Voice / Talk Arc Reactor Button */}
          <div className="flex flex-col items-center">
            <button
              id="btn-voice-talk"
              type="button"
              onClick={onToggleConnect}
              disabled={isConnecting}
              className={`group relative w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center mb-1 transition-all duration-300 active:scale-95 focus:outline-none backdrop-blur-xl ${
                isConnected
                  ? 'bg-gradient-to-b from-emerald-400/40 via-green-600/40 to-teal-950/90 border-2 border-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.7),inset_0_0_15px_rgba(52,211,153,0.5)] text-white'
                  : isConnecting
                  ? 'bg-cyan-500/25 border-2 border-cyan-400 text-white animate-pulse shadow-[0_0_20px_rgba(6,182,212,0.6)]'
                  : 'bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-400/40 text-emerald-200 shadow-[0_4px_20px_rgba(0,0,0,0.6),inset_0_1px_2px_rgba(52,211,153,0.3)] hover:border-emerald-300 hover:shadow-[0_0_18px_rgba(16,185,129,0.45)]'
              }`}
              title={isConnected ? 'Voice connection active' : 'Initiate voice link'}
            >
              {/* Rotating Arc Reactor Bevel Ring when connected */}
              {isConnected && (
                <div className="absolute inset-0 rounded-full border border-dashed border-emerald-300/80 animate-spin pointer-events-none" style={{ animationDuration: '10s' }} />
              )}

              {isConnecting ? (
                <Sparkles className="w-5 h-5 text-cyan-300 animate-spin" />
              ) : (
                <Mic className={`w-5 h-5 drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] ${isConnected ? 'text-white' : 'text-emerald-300'}`} />
              )}
              {/* Tactical Top Bevel Highlight */}
              <div className="absolute top-1 left-2.5 right-2.5 h-2 rounded-full bg-gradient-to-b from-white/50 to-transparent pointer-events-none" />
            </button>
            <span className="text-[10px] font-mono tracking-wider text-emerald-300 font-bold uppercase">
              VOICE
            </span>
          </div>

          {/* 2. Mute / Hush Button */}
          <div className="flex flex-col items-center">
            {state === 'speaking' ? (
              <button
                id="btn-interrupt"
                type="button"
                onClick={onInterrupt}
                className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center mb-1 transition-all active:scale-95 focus:outline-none backdrop-blur-xl bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/70 text-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.45),inset_0_1px_2px_rgba(255,255,255,0.4)]"
                title="Interrupt / Hush speech"
              >
                <VolumeX className="w-5 h-5 text-amber-300 drop-shadow" />
                <div className="absolute top-1 left-2.5 right-2.5 h-2 rounded-full bg-gradient-to-b from-white/40 to-transparent pointer-events-none" />
              </button>
            ) : (
              <button
                id="btn-mute"
                type="button"
                onClick={onToggleMute}
                className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center mb-1 transition-all active:scale-95 focus:outline-none backdrop-blur-xl ${
                  isMuted
                    ? 'bg-rose-950/80 border-2 border-rose-500 text-white shadow-[0_0_20px_rgba(244,63,94,0.5),inset_0_1px_2px_rgba(255,255,255,0.3)]'
                    : 'bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-400/40 text-emerald-200 shadow-[0_4px_20px_rgba(0,0,0,0.6),inset_0_1px_2px_rgba(52,211,153,0.3)] hover:border-emerald-300 hover:shadow-[0_0_18px_rgba(16,185,129,0.45)]'
                }`}
                title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
              >
                {isMuted ? (
                  <MicOff className="w-5 h-5 text-rose-300 drop-shadow" />
                ) : (
                  <Mic className="w-5 h-5 text-emerald-300 drop-shadow" />
                )}
                <div className="absolute top-1 left-2.5 right-2.5 h-2 rounded-full bg-gradient-to-b from-white/40 to-transparent pointer-events-none" />
              </button>
            )}
            <span className="text-[10px] font-mono tracking-wider text-emerald-300 font-bold uppercase">
              {state === 'speaking' ? 'HUSH' : isMuted ? 'MUTED' : 'MUTE'}
            </span>
          </div>

          {/* 3. History Button */}
          <div className="flex flex-col items-center">
            <button
              id="btn-history-dock"
              type="button"
              onClick={onOpenHistory}
              className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center mb-1 transition-all active:scale-95 focus:outline-none backdrop-blur-xl bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-400/40 text-emerald-200 shadow-[0_4px_20px_rgba(0,0,0,0.6),inset_0_1px_2px_rgba(52,211,153,0.3)] hover:border-emerald-300 hover:shadow-[0_0_18px_rgba(16,185,129,0.45)]"
              title="Tool & Action Telemetry Logs"
            >
              <History className="w-5 h-5 text-emerald-300 drop-shadow" />
              <div className="absolute top-1 left-2.5 right-2.5 h-2 rounded-full bg-gradient-to-b from-white/40 to-transparent pointer-events-none" />
            </button>
            <span className="text-[10px] font-mono tracking-wider text-emerald-300 font-bold uppercase">
              HISTORY
            </span>
          </div>

          {/* 4. Settings / Persona Button */}
          <div className="flex flex-col items-center">
            <button
              id="btn-settings-dock"
              type="button"
              onClick={onOpenSettings}
              className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center mb-1 transition-all active:scale-95 focus:outline-none backdrop-blur-xl bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-400/40 text-emerald-200 shadow-[0_4px_20px_rgba(0,0,0,0.6),inset_0_1px_2px_rgba(52,211,153,0.3)] hover:border-emerald-300 hover:shadow-[0_0_18px_rgba(16,185,129,0.45)]"
              title="Quantum Voice & Memory Matrix"
            >
              <Sliders className="w-5 h-5 text-emerald-300 drop-shadow" />
              <div className="absolute top-1 left-2.5 right-2.5 h-2 rounded-full bg-gradient-to-b from-white/40 to-transparent pointer-events-none" />
            </button>
            <span className="text-[10px] font-mono tracking-wider text-emerald-300 font-bold uppercase">
              SETTINGS
            </span>
          </div>

          {/* 5. End Button - Stark Red Core Kill-Switch */}
          <div className="flex flex-col items-center">
            <button
              id="btn-end-session"
              type="button"
              onClick={onToggleConnect}
              className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center mb-1 transition-all active:scale-95 focus:outline-none backdrop-blur-xl bg-gradient-to-b from-rose-700/60 via-red-900/70 to-rose-950/90 border border-rose-500/60 hover:border-rose-400 text-white shadow-[0_4px_25px_rgba(225,29,72,0.45),inset_0_1px_2px_rgba(255,255,255,0.4)] hover:shadow-[0_0_25px_rgba(225,29,72,0.65)]"
              title="End Voice Session"
            >
              <PhoneOff className="w-5 h-5 text-white drop-shadow" />
              <div className="absolute top-1 left-2.5 right-2.5 h-2 rounded-full bg-gradient-to-b from-white/50 to-transparent pointer-events-none" />
            </button>
            <span className="text-[10px] font-mono tracking-wider text-rose-400 font-bold uppercase">
              END
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
