import React from 'react';
import { MicOff, ExternalLink, RefreshCw, AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AuraTheme } from '../types';

interface MicPermissionModalProps {
  isOpen: boolean;
  theme: AuraTheme;
  onClose: () => void;
  onRetry: () => void;
}

export const MicPermissionModal: React.FC<MicPermissionModalProps> = ({
  isOpen,
  theme,
  onClose,
  onRetry,
}) => {
  const handleOpenInNewTab = () => {
    window.open(window.location.href, '_blank', 'noopener,noreferrer');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/85 backdrop-blur-xl"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative w-full max-w-lg bg-slate-950/95 border border-emerald-500/30 rounded-3xl p-6 sm:p-7 shadow-[0_25px_60px_rgba(0,0,0,0.85)] overflow-hidden z-10 text-slate-100 backdrop-blur-2xl"
          >
            {/* Close Button */}
            <button
              id="btn-close-perm-modal"
              type="button"
              onClick={onClose}
              className="absolute top-5 right-5 p-2 rounded-2xl text-slate-400 hover:text-white hover:bg-slate-900/80 transition-colors focus:outline-none"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="flex items-start gap-4 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-rose-950/60 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0 shadow-[0_0_20px_rgba(244,63,94,0.3)]">
                <MicOff className="w-6 h-6" />
              </div>
              <div className="pr-6">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-rose-400 bg-rose-950/50 px-2.5 py-0.5 rounded-full border border-rose-500/30">
                    Audio Access Required
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Microphone Permission Needed
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Sam is a voice-powered assistant. Please allow microphone access to talk in real-time.
                </p>
              </div>
            </div>

            {/* Diagnostic & Quick Fix Steps */}
            <div className="space-y-3 my-5 bg-slate-900/60 border border-emerald-500/20 rounded-2xl p-4 text-xs">
              <div className="font-semibold text-slate-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                How to enable voice connection:
              </div>

              <ul className="space-y-2.5 text-slate-300 ml-1">
                <li className="flex items-start gap-2.5">
                  <span className="w-4 h-4 rounded-full bg-slate-800 text-[10px] font-mono font-bold flex items-center justify-center text-emerald-400 shrink-0 mt-0.5 border border-emerald-500/30">
                    1
                  </span>
                  <span>
                    <strong className="text-white">Browser URL Bar:</strong> Click the permissions/lock icon in your address bar and set <strong>Microphone</strong> to <strong>Allow</strong>.
                  </span>
                </li>

                <li className="flex items-start gap-2.5">
                  <span className="w-4 h-4 rounded-full bg-slate-800 text-[10px] font-mono font-bold flex items-center justify-center text-emerald-400 shrink-0 mt-0.5 border border-emerald-500/30">
                    2
                  </span>
                  <span>
                    <strong className="text-white">New Window Mode:</strong> If you are inside an iframe preview, open in a new tab for native permission handling.
                  </span>
                </li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                id="btn-open-standalone-tab"
                type="button"
                onClick={handleOpenInNewTab}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:brightness-110 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all active:scale-95 shadow-[0_0_20px_rgba(16,185,129,0.4)]"
              >
                <ExternalLink className="w-4 h-4" />
                Open in New Tab
              </button>

              <button
                id="btn-retry-mic"
                type="button"
                onClick={() => {
                  onClose();
                  onRetry();
                }}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-emerald-500/30 text-white font-semibold text-xs tracking-wide transition-all active:scale-95 hover:border-emerald-400/50"
              >
                <RefreshCw className="w-4 h-4 text-emerald-400" />
                Retry Mic Access
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
