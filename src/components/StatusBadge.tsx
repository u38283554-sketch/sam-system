import React from 'react';
import { SessionState, AuraTheme } from '../types';
import { Sparkles, Mic, Volume2, Radio, AlertCircle, Power } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StatusBadgeProps {
  state: SessionState;
  theme: AuraTheme;
  userVolume: number;
  assistantVolume: number;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  state,
  theme,
  userVolume,
  assistantVolume,
}) => {
  const getBadgeContent = () => {
    switch (state) {
      case 'disconnected':
        return {
          icon: <Power className="w-3.5 h-3.5 text-zinc-400" />,
          label: 'Aman is Resting',
          subLabel: 'Tap the central button to connect',
          dotColor: 'bg-zinc-600',
          borderColor: 'border-zinc-800',
          bgColor: 'bg-zinc-900/70',
        };
      case 'connecting':
        return {
          icon: <Radio className="w-3.5 h-3.5 text-amber-400 animate-spin" />,
          label: 'Connecting to Gemini Live',
          subLabel: 'Calibrating 24kHz audio channel...',
          dotColor: 'bg-amber-400 animate-ping',
          borderColor: 'border-amber-500/40',
          bgColor: 'bg-amber-950/40',
        };
      case 'listening':
        return {
          icon: <Mic className={`w-3.5 h-3.5 ${theme.secondary}`} />,
          label: 'Aman is Listening',
          subLabel: userVolume > 0.1 ? 'Hearing you speak...' : 'Speak freely anytime',
          dotColor: 'bg-emerald-400 animate-pulse',
          borderColor: 'border-emerald-500/30',
          bgColor: 'bg-emerald-950/30',
        };
      case 'speaking':
        return {
          icon: <Volume2 className={`w-3.5 h-3.5 ${theme.secondary}`} />,
          label: 'Aman is Speaking',
          subLabel: 'Tap or speak to interrupt',
          dotColor: 'bg-cyan-400 animate-pulse',
          borderColor: 'border-cyan-500/40',
          bgColor: 'bg-cyan-950/40',
        };
      case 'interrupted':
        return {
          icon: <Sparkles className="w-3.5 h-3.5 text-amber-300" />,
          label: 'Interrupted',
          subLabel: 'Listening to your response...',
          dotColor: 'bg-amber-400',
          borderColor: 'border-amber-500/30',
          bgColor: 'bg-amber-950/30',
        };
      case 'error':
        return {
          icon: <AlertCircle className="w-3.5 h-3.5 text-rose-400" />,
          label: 'Connection Error',
          subLabel: 'Check microphone permission and retry',
          dotColor: 'bg-rose-500',
          borderColor: 'border-rose-500/40',
          bgColor: 'bg-rose-950/40',
        };
    }
  };

  const info = getBadgeContent();

  return (
    <div className="flex flex-col items-center gap-1.5 z-10 select-none">
      <AnimatePresence mode="wait">
        <motion.div
          key={state}
          initial={{ opacity: 0, y: -6, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          className={`inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border backdrop-blur-md transition-all shadow-lg ${info.bgColor} ${info.borderColor}`}
          style={{
            boxShadow:
              state === 'speaking' || state === 'listening'
                ? `0 0 20px ${theme.glow}`
                : undefined,
          }}
        >
          <div className="relative flex items-center justify-center">
            <div className={`w-2 h-2 rounded-full ${info.dotColor}`} />
          </div>
          <span className="text-xs font-semibold tracking-wide uppercase text-zinc-200 flex items-center gap-1.5">
            {info.icon}
            {info.label}
          </span>
        </motion.div>
      </AnimatePresence>

      <span className="text-[13px] text-zinc-400 font-medium tracking-normal text-center min-h-[20px]">
        {info.subLabel}
      </span>
    </div>
  );
};
