import React, { useState } from 'react';
import { AssistantConfig, AuraTheme } from '../types';
import { AVAILABLE_VOICES, AURA_THEMES, SUGGESTED_VOICE_PROMPTS } from '../constants/themeData';
import { X, Volume2, Mic, Palette, Sparkles, Check, Play, HeartHandshake, UserCheck, BookOpen, Mail, Send, AlertCircle, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SettingsDrawerProps {
  isOpen: boolean;
  config: AssistantConfig;
  currentTheme: AuraTheme;
  onClose: () => void;
  onUpdateConfig: (newConfig: AssistantConfig) => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  isOpen,
  config,
  currentTheme,
  onClose,
  onUpdateConfig,
}) => {
  const [showAksharaDetails, setShowAksharaDetails] = useState(true);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [testStatus, setTestStatus] = useState<{ success?: boolean; message?: string } | null>(null);

  const handleVoiceChange = (voiceId: string) => {
    onUpdateConfig({ ...config, voiceName: voiceId });
  };

  const handleMoodChange = (moodId: any) => {
    onUpdateConfig({ ...config, auraMood: moodId });
  };

  const testN8nWebhook = async () => {
    if (!config.n8nWebhookUrl) {
      setTestStatus({
        success: false,
        message: 'Please enter your n8n Webhook URL before testing.',
      });
      return;
    }

    setTestingWebhook(true);
    setTestStatus(null);

    try {
      const res = await fetch('/api/test-n8n-webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          webhookUrl: config.n8nWebhookUrl,
          testEmail: config.defaultEmail || 'u38283554@gmail.com',
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTestStatus({
          success: true,
          message: data.message || 'n8n Webhook reached successfully!',
        });
      } else {
        setTestStatus({
          success: false,
          message: data.error || data.message || 'Webhook returned an error response.',
        });
      }
    } catch (err: any) {
      setTestStatus({
        success: false,
        message: err.message || 'Failed to connect to n8n webhook URL',
      });
    } finally {
      setTestingWebhook(false);
    }
  };

  const playTestTone = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {
      console.error('Test tone failed', e);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-xl">
          {/* Backdrop Click */}
          <div className="absolute inset-0" onClick={onClose} />

          {/* Modal / Drawer Content */}
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 60, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto bg-slate-950/95 border border-sky-500/30 rounded-t-3xl sm:rounded-3xl p-6 shadow-[0_20px_60px_rgba(0,0,0,0.8)] text-slate-100 flex flex-col gap-6 backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-emerald-500/20 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-slate-900 border border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">Sam Voice & Memory Settings</h3>
                  <p className="text-xs text-slate-400">Gemini voice profile, memory context & visual themes</p>
                </div>
              </div>

              <button
                id="btn-close-settings"
                type="button"
                onClick={onClose}
                className="p-2 rounded-2xl text-slate-400 hover:text-slate-100 hover:bg-slate-900/80 border border-transparent hover:border-emerald-500/30 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Voice Model Selector */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                  Gemini Voice Profile
                </label>
                <button
                  id="btn-test-sound"
                  type="button"
                  onClick={playTestTone}
                  className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-medium transition-colors"
                >
                  <Play className="w-3 h-3" /> Test Frequency
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {AVAILABLE_VOICES.map((v) => {
                  const isSelected = config.voiceName === v.id;
                  return (
                    <button
                      key={v.id}
                      id={`btn-voice-${v.id.toLowerCase()}`}
                      type="button"
                      onClick={() => handleVoiceChange(v.id)}
                      className={`p-3.5 rounded-2xl border text-left flex flex-col gap-1 transition-all ${
                        isSelected
                          ? 'border-emerald-400 bg-emerald-950/50 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                          : 'border-emerald-500/20 bg-slate-900/60 hover:bg-slate-900 hover:border-emerald-400/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-100">{v.name}</span>
                        {isSelected && <Check className="w-4 h-4 text-emerald-400" />}
                      </div>
                      <span className="text-xs font-medium text-emerald-400">{v.style}</span>
                      <p className="text-[11px] text-slate-400 leading-tight mt-0.5">{v.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Aura Theme Selector */}
            <div className="flex flex-col gap-3">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-emerald-400" />
                Visual Aura Theme
              </label>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {Object.values(AURA_THEMES).map((thm) => {
                  const isSelected = config.auraMood === thm.id;
                  return (
                    <button
                      key={thm.id}
                      id={`btn-theme-${thm.id}`}
                      type="button"
                      onClick={() => handleMoodChange(thm.id)}
                      className={`p-2 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                        isSelected
                          ? 'border-emerald-400 bg-emerald-950/60 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                          : 'border-emerald-500/20 bg-slate-900/60 hover:border-emerald-500/40'
                      }`}
                    >
                      <div
                        className="w-7 h-7 rounded-full shadow-inner border border-white/20"
                        style={{ backgroundColor: thm.accentHex }}
                      />
                      <span className="text-[10px] font-medium text-slate-300 truncate w-full text-center">
                        {thm.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mic Sensitivity Slider */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Mic className="w-4 h-4 text-emerald-400" />
                  Mic Input Gain ({config.micSensitivity.toFixed(1)}x)
                </label>
              </div>
              <input
                id="slider-mic-gain"
                type="range"
                min="0.5"
                max="2.5"
                step="0.1"
                value={config.micSensitivity}
                onChange={(e) =>
                  onUpdateConfig({ ...config, micSensitivity: parseFloat(e.target.value) })
                }
                className="w-full h-2 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-emerald-400 border border-emerald-500/20"
              />
            </div>

            {/* Auto Open Tabs Toggle */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900/60 border border-emerald-500/20">
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-200">Auto-Launch Web Browser Actions</span>
                <span className="text-[11px] text-slate-400">
                  Directly launch links when Sam triggers voice commands
                </span>
              </div>
              <input
                id="toggle-auto-open-urls"
                type="checkbox"
                checked={config.autoOpenUrls}
                onChange={(e) => onUpdateConfig({ ...config, autoOpenUrls: e.target.checked })}
                className="w-4 h-4 rounded text-emerald-500 bg-slate-900 border-emerald-500/40 focus:ring-emerald-400"
              />
            </div>

            {/* Gmail & n8n Automation Webhook Configuration */}
            <div className="flex flex-col gap-3 p-4 rounded-2xl bg-slate-900/80 border border-emerald-500/30 shadow-inner">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Gmail & n8n Automation Webhook
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Email Ready
                </span>
              </div>

              <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-emerald-500/20 flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-slate-300">
                    Default Recipient Gmail Address:
                  </label>
                  <input
                    id="input-default-email"
                    type="email"
                    value={config.defaultEmail || 'u38283554@gmail.com'}
                    onChange={(e) => onUpdateConfig({ ...config, defaultEmail: e.target.value })}
                    placeholder="e.g. u38283554@gmail.com"
                    className="w-full bg-slate-900 border border-emerald-500/30 rounded-xl px-3.5 py-2 text-xs font-mono text-emerald-200 focus:outline-none focus:border-emerald-400 transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-semibold text-slate-300">
                      n8n Webhook URL (POST):
                    </label>
                    <span className="text-[10px] text-zinc-500 font-mono">Optional Webhook</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      id="input-n8n-webhook-url"
                      type="url"
                      value={config.n8nWebhookUrl || ''}
                      onChange={(e) => onUpdateConfig({ ...config, n8nWebhookUrl: e.target.value })}
                      placeholder="https://your-n8n-domain.com/webhook/..."
                      className="flex-1 bg-slate-900 border border-emerald-500/30 rounded-xl px-3.5 py-2 text-xs font-mono text-zinc-200 focus:outline-none focus:border-emerald-400 transition-colors placeholder-zinc-600"
                    />
                    <button
                      type="button"
                      onClick={testN8nWebhook}
                      disabled={testingWebhook || !config.n8nWebhookUrl}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        config.n8nWebhookUrl && !testingWebhook
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950 shadow-md active:scale-95'
                          : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                      }`}
                    >
                      {testingWebhook ? (
                        <span className="w-3.5 h-3.5 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      <span>Test</span>
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    When you tell Sam &quot;yeh note mere Gmail par bhej do&quot;, it dispatches the note via this n8n webhook directly to your Gmail inbox.
                  </p>

                  {testStatus && (
                    <div
                      className={`p-2.5 rounded-xl text-xs flex items-center gap-2 mt-1 ${
                        testStatus.success
                          ? 'bg-emerald-950/70 border border-emerald-500/40 text-emerald-300'
                          : 'bg-red-950/70 border border-red-500/40 text-red-300'
                      }`}
                    >
                      {testStatus.success ? (
                        <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                      )}
                      <span>{testStatus.message}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Saved User Identity Profile & Memory Bank */}
            <div className="flex flex-col gap-3 p-4 rounded-2xl bg-slate-900/80 border border-emerald-500/30 shadow-inner">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Saved User Identity (Database Memory)
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Saved In Memory
                </span>
              </div>

              <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-emerald-500/20 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold text-slate-300">
                    Pyaar Se Bulane Wala Naam (Affectionate Name):
                  </label>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-500/30">
                    Active Nickname
                  </span>
                </div>
                <input
                  id="input-user-nickname"
                  type="text"
                  value={config.userName || 'Dillu'}
                  onChange={(e) => onUpdateConfig({ ...config, userName: e.target.value })}
                  placeholder="e.g. Dillu"
                  className="w-full bg-slate-900 border border-emerald-500/30 rounded-xl px-3.5 py-2 text-xs font-bold text-emerald-200 focus:outline-none focus:border-emerald-400 transition-colors"
                />
                <p className="text-[11px] text-slate-400 leading-tight">
                  Sam AI will always recognize and address you as <strong className="text-emerald-300">&quot;{config.userName || 'Dillu'}&quot;</strong> naturally throughout all voice chats.
                </p>
              </div>
            </div>

            {/* Saved Friend Profiles & Memory Bank */}
            <div className="flex flex-col gap-3 p-4 rounded-2xl bg-slate-900/80 border border-emerald-500/30 shadow-inner">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HeartHandshake className="w-4 h-4 text-pink-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Saved Memory: Akshara Profile
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Active Memory
                </span>
              </div>

              <div className="text-xs text-slate-300 space-y-2 bg-slate-950/80 p-3.5 rounded-2xl border border-emerald-500/20">
                <div className="flex items-center justify-between pb-1 border-b border-slate-800">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <HeartHandshake className="w-3.5 h-3.5 text-pink-400" />
                    Akshara (Khaas Dost)
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAksharaDetails(!showAksharaDetails)}
                    className="text-[11px] text-emerald-400 hover:underline"
                  >
                    {showAksharaDetails ? 'Hide Rules' : 'View Rules'}
                  </button>
                </div>

                {showAksharaDetails && (
                  <div className="space-y-2 text-[11px] text-slate-300 mt-1 leading-relaxed">
                    <div>
                      <span className="text-slate-500 font-semibold block">Current Situation:</span>
                      <span>Stress, mental exhaustion, feeling &quot;log use samajhte nahi&quot; (defensive/distant).</span>
                    </div>

                    <div>
                      <span className="text-slate-500 font-semibold block">Tone & Persona Rule:</span>
                      <span>Subtle, confident, mature, and chill. Genuinely care kare par peeche na pighle. Never desperate.</span>
                    </div>

                    <div>
                      <span className="text-slate-500 font-semibold block">Strategy & Advice:</span>
                      <span>No heavy sympathy or lectures. Playful, grounded, deep suggestions to lighten her mood and provide comfort.</span>
                    </div>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-slate-400 italic">
                Sam will automatically reference these relationship insights when asked by voice.
              </p>
            </div>

            {/* Custom Notes / Extra Persona Context */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-emerald-400" />
                Additional Voice Memory & Directives
              </label>
              <textarea
                id="input-custom-persona-notes"
                rows={2}
                value={config.customPersonaNote}
                onChange={(e) => onUpdateConfig({ ...config, customPersonaNote: e.target.value })}
                placeholder="Add any extra instructions or context for Sam to remember..."
                className="w-full bg-slate-900 border border-emerald-500/20 rounded-2xl p-3.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/80 transition-colors"
              />
            </div>

            {/* Suggested Prompts Guide */}
            <div className="flex flex-col gap-2 p-3.5 rounded-2xl bg-slate-900/40 border border-emerald-500/20">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                Voice Commands to Speak With Sam:
              </span>
              <ul className="text-xs text-slate-400 space-y-1 pl-1">
                {SUGGESTED_VOICE_PROMPTS.slice(0, 3).map((prompt, idx) => (
                  <li key={idx} className="italic text-slate-300">
                    &ldquo;{prompt}&rdquo;
                  </li>
                ))}
              </ul>
            </div>

            {/* Footer Done Button */}
            <button
              id="btn-settings-save"
              type="button"
              onClick={onClose}
              className="w-full py-3.5 rounded-2xl font-bold text-sm bg-gradient-to-r from-emerald-400 via-teal-500 to-green-700 text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.4)] hover:brightness-110 active:scale-[0.99] transition-all"
            >
              Save & Return
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
