import React from 'react';
import { SessionState, AuraTheme } from '../types';
import { Mic, MicOff, Brain, Sliders, Radio, Activity, Sparkles, Cpu } from 'lucide-react';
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
  const isListening = state === 'listening';
  const isSpeaking = state === 'speaking';

  // Dynamic reaction scale for central reactor core
  const coreEnergy = isSpeaking
    ? Math.min(1.0, 0.2 + assistantVolume * 2.8)
    : isListening
    ? Math.min(1.0, 0.15 + userVolume * 2.5)
    : isConnecting
    ? 0.4
    : 0.08;

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-4 flex flex-col items-center z-20">
      {/* Futuristic JARVIS Integrated HUD Control Console */}
      <div className="relative w-full max-w-2xl p-1 rounded-3xl sm:rounded-full bg-gradient-to-r from-emerald-500/20 via-cyan-500/30 to-emerald-500/20 shadow-[0_12px_45px_rgba(0,18,12,0.85),0_0_25px_rgba(6,182,212,0.2)]">
        <div
          className="relative px-4 sm:px-8 py-3.5 rounded-[22px] sm:rounded-full backdrop-blur-3xl bg-slate-950/90 border border-emerald-400/25 flex items-center justify-between sm:justify-center gap-2 sm:gap-6 md:gap-8"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(6, 182, 212, 0.12) 0%, rgba(2, 6, 23, 0.96) 80%)',
          }}
        >
          {/* Subtle Cyber Glowing Horizon Line */}
          <div className="absolute top-0 left-8 right-8 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent pointer-events-none" />
          <div className="absolute bottom-0 left-8 right-8 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent pointer-events-none" />

          {/* A. VOICE MODE BUTTON */}
          <div className="flex flex-col items-center">
            <button
              id="btn-voice-mode"
              type="button"
              onClick={isConnected ? onToggleMute : onToggleConnect}
              className={`group relative w-11 h-11 sm:w-13 sm:h-13 rounded-full flex items-center justify-center mb-1.5 transition-all duration-300 active:scale-95 focus:outline-none backdrop-blur-xl ${
                isMuted
                  ? 'bg-rose-950/70 border border-rose-500/60 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.4)]'
                  : isConnected
                  ? 'bg-emerald-950/60 border border-emerald-400/60 text-emerald-300 shadow-[0_0_18px_rgba(52,211,153,0.5),inset_0_0_10px_rgba(16,185,129,0.3)]'
                  : 'bg-slate-900/60 hover:bg-slate-800/80 border border-cyan-500/30 text-cyan-300 hover:border-cyan-400 hover:shadow-[0_0_14px_rgba(6,182,212,0.4)]'
              }`}
              title={isMuted ? 'Microphone Muted (Click to unmute)' : isConnected ? 'Voice Stream Active (Click to mute)' : 'Activate Voice Stream'}
            >
              {/* Pulsing ring in active voice mode */}
              {isConnected && !isMuted && (
                <div className="absolute inset-0 rounded-full border border-emerald-400/50 animate-ping pointer-events-none opacity-40" />
              )}
              {isMuted ? (
                <MicOff className="w-4 h-4 sm:w-5 sm:h-5 text-rose-300 drop-shadow-[0_0_6px_rgba(244,63,94,0.8)]" />
              ) : (
                <Mic className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-200 group-hover:text-cyan-100 drop-shadow-[0_0_8px_rgba(6,182,212,0.7)]" />
              )}
            </button>
            <span className="text-[9px] sm:text-[10px] font-mono tracking-wider text-cyan-300/90 font-semibold uppercase whitespace-nowrap">
              VOICE MODE
            </span>
          </div>

          {/* B. LISTENING MODE BUTTON / INDICATOR */}
          <div className="flex flex-col items-center">
            <button
              id="btn-listening-mode"
              type="button"
              onClick={isSpeaking ? onInterrupt : onToggleConnect}
              className={`group relative w-11 h-11 sm:w-13 sm:h-13 rounded-full flex items-center justify-center mb-1.5 transition-all duration-300 active:scale-95 focus:outline-none backdrop-blur-xl ${
                isSpeaking
                  ? 'bg-amber-950/70 border border-amber-400/70 text-amber-200 shadow-[0_0_18px_rgba(245,158,11,0.5)]'
                  : isListening
                  ? 'bg-cyan-950/80 border border-cyan-400/80 text-cyan-200 shadow-[0_0_20px_rgba(6,182,212,0.6),inset_0_0_12px_rgba(6,182,212,0.4)]'
                  : 'bg-slate-900/60 hover:bg-slate-800/80 border border-emerald-500/30 text-emerald-300 hover:border-emerald-400 hover:shadow-[0_0_14px_rgba(52,211,153,0.4)]'
              }`}
              title={isSpeaking ? 'Interrupt Sam' : isListening ? 'Listening to voice...' : 'Activate Voice Stream'}
            >
              {isListening && (
                <div className="absolute inset-0 rounded-full border border-dashed border-cyan-300/80 animate-spin pointer-events-none" style={{ animationDuration: '6s' }} />
              )}
              {isSpeaking ? (
                <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 animate-pulse drop-shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
              ) : (
                <Radio className={`w-4 h-4 sm:w-5 sm:h-5 ${isListening ? 'text-cyan-300 animate-pulse' : 'text-emerald-300'} drop-shadow-[0_0_8px_rgba(52,211,153,0.7)]`} />
              )}
            </button>
            <span className="text-[9px] sm:text-[10px] font-mono tracking-wider text-emerald-300/90 font-semibold uppercase whitespace-nowrap">
              {isSpeaking ? 'SPEAKING' : 'LISTENING'}
            </span>
          </div>

          {/* C. MAIN CORE: LARGE CENTRAL CIRCULAR FUTURISTIC REACTOR CONTROL */}
          <div className="flex flex-col items-center px-1 sm:px-2">
            <button
              id="btn-main-core"
              type="button"
              onClick={onToggleConnect}
              disabled={isConnecting}
              className="group relative w-14 h-14 sm:w-18 sm:h-18 rounded-full flex items-center justify-center mb-1 transition-all duration-300 active:scale-95 focus:outline-none"
              title={isConnected ? 'Sam Core Active (Click to toggle voice stream)' : 'Activate Sam Core Quantum Link'}
            >
              {/* Outer Rotating HUD Segmented Caliper Ring */}
              <div
                className={`absolute -inset-1 sm:-inset-1.5 rounded-full border-2 border-dashed transition-all duration-500 pointer-events-none ${
                  isConnected
                    ? 'border-cyan-400/80 animate-spin'
                    : isConnecting
                    ? 'border-amber-400/80 animate-spin'
                    : 'border-emerald-500/40 group-hover:border-emerald-400/70'
                }`}
                style={{ animationDuration: isConnected ? '8s' : '18s' }}
              />

              {/* Holographic Glowing Ambient Aura */}
              <div
                className={`absolute inset-0 rounded-full blur-md transition-all duration-300 pointer-events-none ${
                  isSpeaking
                    ? 'bg-emerald-400/50 scale-110'
                    : isListening
                    ? 'bg-cyan-400/50 scale-110'
                    : isConnecting
                    ? 'bg-amber-400/40 animate-pulse'
                    : 'bg-emerald-500/20 group-hover:bg-cyan-500/30'
                }`}
              />

              {/* Central Core Chassis */}
              <div
                className={`relative w-full h-full rounded-full flex items-center justify-center border-2 transition-all duration-300 backdrop-blur-2xl ${
                  isConnected
                    ? 'bg-gradient-to-b from-cyan-900/60 via-slate-950 to-emerald-950/80 border-cyan-400 shadow-[0_0_25px_rgba(6,182,212,0.8),inset_0_0_15px_rgba(52,211,153,0.6)]'
                    : isConnecting
                    ? 'bg-slate-900 border-amber-400 text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.6)]'
                    : 'bg-gradient-to-b from-slate-900 via-slate-950 to-emerald-950 border-emerald-400/50 group-hover:border-cyan-300 shadow-[0_4px_20px_rgba(0,0,0,0.8),inset_0_1px_2px_rgba(52,211,153,0.4)]'
                }`}
              >
                {/* Internal Quantum Reaction Waveform */}
                <div
                  className="absolute inset-2 rounded-full border border-emerald-400/40 transition-transform duration-300 pointer-events-none"
                  style={{
                    transform: `scale(${1.0 + coreEnergy * 0.25})`,
                  }}
                />

                {isConnecting ? (
                  <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 text-amber-300 animate-spin" />
                ) : isConnected ? (
                  <div className="relative flex items-center justify-center">
                    <span className="absolute w-3 h-3 rounded-full bg-cyan-300 animate-ping opacity-75" />
                    <Cpu className="w-6 h-6 sm:w-7 sm:h-7 text-cyan-200 drop-shadow-[0_0_12px_rgba(6,182,212,0.9)]" />
                  </div>
                ) : (
                  <Cpu className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-300 group-hover:text-cyan-200 group-hover:scale-110 transition-all drop-shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
                )}
              </div>
            </button>
            <span className="text-[10px] sm:text-[11px] font-mono tracking-widest text-cyan-200 font-bold uppercase drop-shadow-[0_0_8px_rgba(6,182,212,0.7)] whitespace-nowrap">
              MAIN CORE
            </span>
          </div>

          {/* D. MEMORY CORE BUTTON */}
          <div className="flex flex-col items-center">
            <button
              id="btn-memory-core"
              type="button"
              onClick={onOpenSettings}
              className="group relative w-11 h-11 sm:w-13 sm:h-13 rounded-full flex items-center justify-center mb-1.5 transition-all duration-300 active:scale-95 focus:outline-none backdrop-blur-xl bg-slate-900/60 hover:bg-slate-800/80 border border-emerald-500/30 text-emerald-300 hover:border-emerald-400 hover:shadow-[0_0_14px_rgba(52,211,153,0.4)]"
              title="Sam Neural Memory & Context Core"
            >
              <Brain className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-300 group-hover:text-emerald-200 group-hover:scale-110 transition-transform drop-shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
            </button>
            <span className="text-[9px] sm:text-[10px] font-mono tracking-wider text-emerald-300/90 font-semibold uppercase whitespace-nowrap">
              MEMORY CORE
            </span>
          </div>

          {/* E. SYSTEM CONTROL BUTTON */}
          <div className="flex flex-col items-center">
            <button
              id="btn-system-ctrl"
              type="button"
              onClick={onOpenSettings}
              className="group relative w-11 h-11 sm:w-13 sm:h-13 rounded-full flex items-center justify-center mb-1.5 transition-all duration-300 active:scale-95 focus:outline-none backdrop-blur-xl bg-slate-900/60 hover:bg-slate-800/80 border border-cyan-500/30 text-cyan-300 hover:border-cyan-400 hover:shadow-[0_0_14px_rgba(6,182,212,0.4)]"
              title="System Control & Diagnostics"
            >
              <Sliders className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-300 group-hover:text-cyan-200 group-hover:scale-110 transition-transform drop-shadow-[0_0_8px_rgba(6,182,212,0.7)]" />
            </button>
            <span className="text-[9px] sm:text-[10px] font-mono tracking-wider text-cyan-300/90 font-semibold uppercase whitespace-nowrap">
              SYSTEM CTRL
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
