import React from 'react';
import { ToolExecutionEvent, AuraTheme } from '../types';
import { X, History, ExternalLink, Globe, Search, Clock, Palette, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ActionHistoryDrawerProps {
  isOpen: boolean;
  events: ToolExecutionEvent[];
  theme: AuraTheme;
  onClose: () => void;
  onClear: () => void;
}

export const ActionHistoryDrawer: React.FC<ActionHistoryDrawerProps> = ({
  isOpen,
  events,
  theme,
  onClose,
  onClear,
}) => {
  const getToolIcon = (tool: string) => {
    switch (tool) {
      case 'openWebsite':
        return <Globe className="w-4 h-4 text-sky-400" />;
      case 'searchWeb':
        return <Search className="w-4 h-4 text-amber-400" />;
      case 'getCurrentTime':
        return <Clock className="w-4 h-4 text-emerald-400" />;
      case 'changeAuraMood':
        return <Palette className="w-4 h-4 text-pink-400" />;
      default:
        return <Globe className="w-4 h-4 text-sky-400" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-xl">
          <div className="absolute inset-0" onClick={onClose} />

          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 60, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto bg-slate-950/95 border border-emerald-500/30 rounded-t-3xl sm:rounded-3xl p-6 shadow-[0_20px_60px_rgba(0,0,0,0.8)] text-slate-100 flex flex-col gap-5 backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-emerald-500/20 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-slate-900 border border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">Live Voice Actions</h3>
                  <p className="text-xs text-slate-400">Tools triggered via voice by Dilshad</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {events.length > 0 && (
                  <button
                    id="btn-clear-history"
                    type="button"
                    onClick={onClear}
                    className="p-2 rounded-2xl text-slate-400 hover:text-rose-400 hover:bg-slate-900/80 border border-transparent hover:border-rose-500/30 transition-all"
                    title="Clear history"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  id="btn-close-history"
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-2xl text-slate-400 hover:text-slate-100 hover:bg-slate-900/80 border border-transparent hover:border-emerald-500/30 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* List */}
            {events.length === 0 ? (
              <div className="py-12 text-center flex flex-col items-center gap-2">
                <div className="w-14 h-14 rounded-2xl bg-slate-900/80 border border-emerald-500/20 flex items-center justify-center text-emerald-400/50 shadow-inner">
                  <History className="w-7 h-7" />
                </div>
                <p className="text-sm font-semibold text-slate-300">No voice actions yet</p>
                <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                  Speak into your mic: ask Dilshad to open YouTube, search the web, check the time, or talk about Akshara!
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {events.map((evt) => (
                  <div
                    key={evt.id}
                    className="p-3.5 rounded-2xl bg-slate-900/70 border border-emerald-500/20 flex items-start gap-3 hover:border-emerald-400/40 transition-colors shadow-sm"
                  >
                    <div className="p-2 rounded-xl bg-slate-950 border border-emerald-500/30 shrink-0">
                      {getToolIcon(evt.tool)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-slate-200 truncate">{evt.title}</h4>
                        <span className="text-[10px] font-mono text-slate-400 shrink-0">
                          {new Date(evt.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{evt.description}</p>

                      {evt.actionUrl && (
                        <a
                          href={evt.actionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 mt-2.5 px-3 py-1 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-xs font-semibold text-emerald-300 hover:text-emerald-200 hover:border-emerald-400/60 transition-all shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                        >
                          <span>Open Link</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
