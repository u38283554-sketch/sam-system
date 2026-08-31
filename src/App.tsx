/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { SessionState, AuraMood, ToolExecutionEvent, AssistantConfig, ChatMessage } from './types';
import { AURA_THEMES } from './constants/themeData';
import { LiveSessionManager } from './services/liveSession';
import { SamAvatarVisualizer } from './components/SamAvatarVisualizer';
import { MainControlDock } from './components/MainControlDock';
import { SettingsDrawer } from './components/SettingsDrawer';
import { ActionHistoryDrawer } from './components/ActionHistoryDrawer';
import { CyberBackground } from './components/CyberBackground';
import { MicPermissionModal } from './components/MicPermissionModal';
import { UnifiedChatConsole } from './components/UnifiedChatConsole';
import { openUrlInNewTab, normalizeUrl } from './utils/urlOpener';
import { Sliders, History, AlertTriangle, Sparkles, Radio, Laptop, X, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import deskMockupImg from './assets/images/sam_laptop_mockup_1787800964931.jpg';
import xpsStudioMockupImg from './assets/images/sam_xps_studio_mockup_1787801262307.jpg';
import samAiScreenImg from './assets/images/sam_ai_screen_1788181381671.jpg';

export default function App() {
  const [sessionState, setSessionState] = useState<SessionState>('disconnected');
  const [userVolume, setUserVolume] = useState<number>(0);
  const [assistantVolume, setAssistantVolume] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isMicPermissionError, setIsMicPermissionError] = useState<boolean>(false);
  const [isMicModalOpen, setIsMicModalOpen] = useState<boolean>(false);
  const [selectedShowcaseView, setSelectedShowcaseView] = useState<'sam_ai' | 'xps_studio' | 'desk_closeup'>('sam_ai');
  const [activeTab, setActiveTab] = useState<'visualizer' | 'chat'>('visualizer');

  const [config, setConfig] = useState<AssistantConfig>(() => {
    try {
      const saved = localStorage.getItem('sam_assistant_config');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          userName: parsed.userName || 'Dillu',
          voiceName: parsed.voiceName || 'Kore',
          auraMood: parsed.auraMood || 'emerald-matrix',
          micSensitivity: typeof parsed.micSensitivity === 'number' ? parsed.micSensitivity : 1.0,
          customPersonaNote: parsed.customPersonaNote || '',
          autoOpenUrls: parsed.autoOpenUrls !== false,
          n8nWebhookUrl: parsed.n8nWebhookUrl || '',
          defaultEmail: parsed.defaultEmail || 'u38283554@gmail.com',
        };
      }
    } catch (e) {
      console.warn('Could not read saved config from localStorage', e);
    }
    return {
      userName: 'Dillu',
      voiceName: 'Kore',
      auraMood: 'emerald-matrix',
      micSensitivity: 1.0,
      customPersonaNote: '',
      autoOpenUrls: true,
      n8nWebhookUrl: '',
      defaultEmail: 'u38283554@gmail.com',
    };
  });

  const [historyEvents, setHistoryEvents] = useState<ToolExecutionEvent[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'init-welcome',
      sender: 'assistant',
      mode: 'text',
      text: 'Hey Dillu! Sam AI assistant system ready hai. Kuch bhi bolo ya type karo—YouTube kholna ho, Gmail par note bhejna ho, ya Akshara ke liye mast advice chahiye ho!',
      timestamp: Date.now() - 1000,
    },
  ]);

  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [isDeskShowcaseOpen, setIsDeskShowcaseOpen] = useState<boolean>(false);

  const liveSessionRef = useRef<LiveSessionManager | null>(null);
  const currentTheme = AURA_THEMES[config.auraMood] || AURA_THEMES['emerald-matrix'];

  // Save config changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('sam_assistant_config', JSON.stringify(config));
    } catch (e) {
      console.warn('Could not save config to localStorage', e);
    }
  }, [config]);

  // Initialize or re-configure LiveSessionManager
  useEffect(() => {
    const manager = new LiveSessionManager(config, {
      onStateChange: (newState) => {
        setSessionState(newState);
        if (newState === 'listening' || newState === 'speaking') {
          setErrorMessage(null);
          setIsMicPermissionError(false);
        }
      },
      onUserVolume: (vol) => {
        setUserVolume(vol);
      },
      onAssistantVolume: (vol) => {
        setAssistantVolume(vol);
      },
      onToolExecution: (toolEvent) => {
        setHistoryEvents((prev) => [toolEvent, ...prev]);

        // Add action event into unified chat feed
        setChatMessages((prev) => [
          ...prev,
          {
            id: `action-${toolEvent.id}`,
            sender: 'assistant',
            mode: 'action',
            text: toolEvent.description,
            timestamp: toolEvent.timestamp,
            toolEvent,
          },
        ]);

        // If tool was changeAuraMood, update aura theme in state
        if (toolEvent.tool === 'changeAuraMood' && toolEvent.args?.mood) {
          const requestedMood = toolEvent.args.mood as AuraMood;
          if (AURA_THEMES[requestedMood]) {
            setConfig((c) => ({ ...c, auraMood: requestedMood }));
          }
        }
      },
      onUserTranscript: (text) => {
        setChatMessages((prev) => [
          ...prev,
          {
            id: `voice-user-${Date.now()}`,
            sender: 'user',
            mode: 'voice',
            text,
            timestamp: Date.now(),
          },
        ]);
      },
      onAssistantResponse: (text) => {
        setChatMessages((prev) => [
          ...prev,
          {
            id: `voice-ai-${Date.now()}`,
            sender: 'assistant',
            mode: 'voice',
            text,
            timestamp: Date.now(),
          },
        ]);
      },
      onError: (err) => {
        setErrorMessage(err);
        const isMicDenied =
          err.toLowerCase().includes('permission') ||
          err.toLowerCase().includes('microphone') ||
          err.toLowerCase().includes('denied');

        if (isMicDenied) {
          setIsMicPermissionError(true);
          setIsMicModalOpen(true);
          setSessionState((prev) => (prev === 'connecting' || prev === 'listening' ? 'listening' : prev));
        } else {
          setSessionState('error');
        }
      },
    });

    liveSessionRef.current = manager;

    return () => {
      manager.disconnect();
    };
  }, []); // Run once on mount

  // Sync config updates to live session manager
  useEffect(() => {
    if (liveSessionRef.current) {
      liveSessionRef.current.updateConfig(config);
    }
  }, [config]);

  const handleToggleConnect = useCallback(async () => {
    if (!liveSessionRef.current) return;

    if (sessionState === 'disconnected' || sessionState === 'error') {
      setErrorMessage(null);
      setIsMicPermissionError(false);
      await liveSessionRef.current.connect();
    } else {
      liveSessionRef.current.disconnect();
      setSessionState('disconnected');
    }
  }, [sessionState]);

  const handleToggleMute = useCallback(() => {
    if (!liveSessionRef.current) return;
    const nextMuted = !isMuted;
    liveSessionRef.current.setMuted(nextMuted);
    setIsMuted(nextMuted);
  }, [isMuted]);

  const handleInterrupt = useCallback(() => {
    if (!liveSessionRef.current) return;
    liveSessionRef.current.interrupt();
  }, []);

  const handleRetryMic = useCallback(async () => {
    if (!liveSessionRef.current) return;
    setErrorMessage(null);
    setIsMicPermissionError(false);
    await liveSessionRef.current.connect();
  }, []);

  // Handle sending a text message from the chat box
  const handleSendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const userMsgId = `user-${Date.now()}`;
      setChatMessages((prev) => [
        ...prev,
        {
          id: userMsgId,
          sender: 'user',
          mode: 'text',
          text: trimmed,
          timestamp: Date.now(),
        },
      ]);

      // Check for quick website navigation patterns
      const lower = trimmed.toLowerCase();
      if (lower.includes('youtube') && (lower.includes('open') || lower.includes('khol') || lower.includes('chalao'))) {
        openUrlInNewTab('https://www.youtube.com');
      } else if (lower.includes('spotify') && (lower.includes('open') || lower.includes('khol') || lower.includes('chalao'))) {
        openUrlInNewTab('https://open.spotify.com');
      } else if (lower.includes('google') && (lower.includes('open') || lower.includes('khol') || lower.includes('search'))) {
        openUrlInNewTab('https://www.google.com');
      }

      // Check if user is asking to send email / note to Gmail
      const isEmailRequest =
        (lower.includes('gmail') || lower.includes('email') || lower.includes('mail')) &&
        (lower.includes('bhej') || lower.includes('send') || lower.includes('note') || lower.includes('deliver'));

      if (isEmailRequest) {
        // Extract note body and send via REST email endpoint
        try {
          const emailRes = await fetch('/api/send-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              recipient: config.defaultEmail || 'u38283554@gmail.com',
              subject: `Note from Sam AI for ${config.userName || 'Dillu'}`,
              body: trimmed,
              n8nWebhookUrl: config.n8nWebhookUrl,
            }),
          });
          const emailData = await emailRes.json();
          const toolEvent: ToolExecutionEvent = {
            id: Math.random().toString(36).substring(2, 9),
            timestamp: Date.now(),
            tool: 'sendEmailNotification',
            args: { recipient: config.defaultEmail, body: trimmed },
            result: emailData,
            title: 'Dispatched to Gmail 📧',
            description: `Sent note to ${config.defaultEmail || 'u38283554@gmail.com'} via n8n automation webhook.`,
            emailDetails: {
              recipient: config.defaultEmail || 'u38283554@gmail.com',
              subject: `Note from Sam AI`,
              body: trimmed,
              status: emailData.statusMessage || 'Forwarded to n8n Webhook',
            },
          };
          setHistoryEvents((prev) => [toolEvent, ...prev]);
          setChatMessages((prev) => [
            ...prev,
            {
              id: `action-${toolEvent.id}`,
              sender: 'assistant',
              mode: 'action',
              text: toolEvent.description,
              timestamp: Date.now(),
              toolEvent,
            },
          ]);
        } catch (mailErr) {
          console.error('Failed to trigger email webhook:', mailErr);
        }
      }

      // Call REST Chat API for direct responsive text reply
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            userName: config.userName || 'Dillu',
            customPrompt: config.customPersonaNote,
            n8nWebhookUrl: config.n8nWebhookUrl,
            defaultEmail: config.defaultEmail,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          setChatMessages((prev) => [
            ...prev,
            {
              id: `ai-${Date.now()}`,
              sender: 'assistant',
              mode: 'text',
              text: data.reply || 'Sorted hai boss!',
              timestamp: Date.now(),
            },
          ]);
        }
      } catch (err: any) {
        console.error('Chat reply error:', err);
      }
    },
    [config]
  );

  const activeVol = sessionState === 'speaking' ? assistantVolume : userVolume;

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-[#021d13] text-[#e2e8f0] font-sans overflow-x-hidden antialiased select-none border-0 sm:border sm:border-emerald-500/30 shadow-[0_0_120px_rgba(4,120,87,0.4)]">
      {/* Ambient Tactical Greenish HUD Backdrop */}
      <CyberBackground theme={currentTheme} />

      {/* Top Iron Man / JARVIS HUD Header Bar */}
      <nav className="flex items-center justify-between px-6 sm:px-12 pt-5 pb-2 z-30">
        {/* Live HUD Link Indicator */}
        <div className="flex items-center space-x-2.5 sm:space-x-3 px-4 py-1.5 rounded-full bg-slate-950/80 border border-emerald-400/40 backdrop-blur-2xl shadow-[0_4px_20px_rgba(16,185,129,0.3),inset_0_1px_1px_rgba(52,211,153,0.3)]">
          <div
            className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full transition-all duration-300 ${
              sessionState === 'speaking' || sessionState === 'listening'
                ? 'bg-emerald-400 shadow-[0_0_16px_rgba(52,211,153,1)] animate-pulse'
                : sessionState === 'connecting'
                ? 'bg-cyan-400 shadow-[0_0_14px_rgba(6,182,212,0.9)] animate-ping'
                : 'bg-emerald-600/80 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
            }`}
          />
          <span className="text-[10px] sm:text-xs font-mono font-bold tracking-[0.2em] sm:tracking-[0.24em] uppercase text-emerald-100 drop-shadow-[0_0_8px_rgba(52,211,153,0.6)]">
            {sessionState === 'speaking'
              ? 'TRANSMITTING VOICE'
              : sessionState === 'listening'
              ? 'SAM LIVE LINK'
              : sessionState === 'connecting'
              ? 'CONNECTING QUANTUM'
              : 'SAM SYSTEM READY'}
          </span>
        </div>

        {/* Center Stark Industries / JARVIS Logo */}
        <div className="flex flex-col items-center">
          <div className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center drop-shadow-[0_0_20px_rgba(16,185,129,0.75)]">
            SAM AI <span className="text-emerald-400 ml-1">.</span>
          </div>
          <span className="text-[9px] font-mono tracking-[0.3em] uppercase text-emerald-400/70 -mt-0.5">
            JARVIS HUD // MK-85
          </span>
        </div>

        {/* Right Actions & Tactical Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-[9px] uppercase tracking-widest text-emerald-400/60 font-mono font-semibold">CORE THEME</span>
            <span className="text-xs font-mono font-bold text-emerald-300 drop-shadow">{currentTheme.name}</span>
          </div>

          {/* View Tab Switcher (Visualizer vs Chat Console) */}
          <div className="flex p-1 rounded-full bg-slate-950/80 border border-emerald-500/30 text-xs">
            <button
              onClick={() => setActiveTab('visualizer')}
              className={`px-3 py-1 rounded-full transition-all flex items-center gap-1.5 ${
                activeTab === 'visualizer'
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Voice Visualizer</span>
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-3 py-1 rounded-full transition-all flex items-center gap-1.5 ${
                activeTab === 'chat'
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Chat & Logs</span>
            </button>
          </div>

          <button
            id="btn-desk-showcase"
            type="button"
            onClick={() => setIsDeskShowcaseOpen(true)}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-emerald-400/40 flex items-center justify-center bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-200 transition-all focus:outline-none backdrop-blur-2xl shadow-[0_4px_16px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(52,211,153,0.4)] hover:border-emerald-300 hover:shadow-[0_0_15px_rgba(16,185,129,0.5)] group"
            title="Photorealistic Executive Persona & Laptop Showcase"
          >
            <Laptop className="w-4 h-4 text-emerald-300 group-hover:scale-110 transition-transform" />
          </button>

          <button
            id="btn-quick-settings"
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-emerald-400/40 flex items-center justify-center bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-200 transition-all focus:outline-none backdrop-blur-2xl shadow-[0_4px_16px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(52,211,153,0.4)] hover:border-emerald-300 hover:shadow-[0_0_15px_rgba(16,185,129,0.5)]"
            title="Sam Voice & Settings"
          >
            <Sliders className="w-4 h-4 text-emerald-300" />
          </button>

          <button
            id="btn-quick-history"
            type="button"
            onClick={() => setIsHistoryOpen(true)}
            className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-emerald-400/40 flex items-center justify-center bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-200 transition-all focus:outline-none backdrop-blur-2xl shadow-[0_4px_16px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(52,211,153,0.4)] hover:border-emerald-300 hover:shadow-[0_0_15px_rgba(16,185,129,0.5)]"
            title="Action Telemetry History"
          >
            <History className="w-4 h-4 text-emerald-300" />
            {historyEvents.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 text-[9px] font-bold text-black flex items-center justify-center shadow-[0_0_12px_rgba(52,211,153,1)]">
                {historyEvents.length}
              </span>
            )}
          </button>
        </div>
      </nav>

      {/* Error Toast Notification */}
      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-lg mx-auto px-4 z-40"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-rose-950/90 border border-rose-500/50 text-rose-200 text-xs backdrop-blur-md shadow-2xl">
              <div className="flex items-center gap-2.5 flex-1">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                <span className="font-medium leading-tight">{errorMessage}</span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                {isMicPermissionError && (
                  <button
                    type="button"
                    onClick={() => setIsMicModalOpen(true)}
                    className="px-2.5 py-1 rounded-lg bg-rose-500 text-black font-bold text-[11px] hover:bg-rose-400 transition-colors uppercase tracking-wider"
                  >
                    Fix Mic Access
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setErrorMessage(null)}
                  className="text-rose-400 hover:text-rose-100 font-bold px-1.5 py-0.5"
                >
                  ✕
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Interactive Stage */}
      <main className="flex-1 flex flex-col items-center justify-center relative px-4 py-2 z-10 w-full max-w-5xl mx-auto">
        {activeTab === 'visualizer' ? (
          /* Voice Visualizer Stage */
          <div className="relative z-10 flex flex-col items-center max-w-xl text-center">
            {/* Dynamic Tactical Audio Equalizer Pillar Waves in Emerald Gradient */}
            <div className="mb-3 flex items-end space-x-2 sm:space-x-2.5 h-14 sm:h-16 px-4 py-2 rounded-2xl bg-emerald-950/30 border border-emerald-500/20 backdrop-blur-md shadow-[0_0_25px_rgba(16,185,129,0.15)]">
              <div
                className="w-1.5 sm:w-2 bg-gradient-to-t from-emerald-800 via-emerald-500 to-emerald-300 rounded-full transition-all duration-100 shadow-[0_0_12px_rgba(52,211,153,0.7)]"
                style={{
                  height: `${Math.max(16, 22 + activeVol * 70 + Math.sin(Date.now() / 200) * 8)}px`,
                  opacity: sessionState === 'speaking' || sessionState === 'listening' ? 0.9 : 0.45,
                }}
              />
              <div
                className="w-1.5 sm:w-2 bg-gradient-to-t from-teal-700 via-emerald-400 to-cyan-300 rounded-full transition-all duration-100 shadow-[0_0_16px_rgba(52,211,153,0.8)]"
                style={{
                  height: `${Math.max(26, 36 + activeVol * 105 + Math.cos(Date.now() / 180) * 10)}px`,
                  opacity: sessionState === 'speaking' || sessionState === 'listening' ? 0.95 : 0.5,
                }}
              />
              <div
                className="w-2 sm:w-2.5 bg-gradient-to-t from-emerald-400 via-white to-white rounded-full transition-all duration-75 shadow-[0_0_28px_rgba(255,255,255,1),0_0_15px_#34d399]"
                style={{
                  height: `${Math.max(42, 58 + activeVol * 135)}px`,
                }}
              />
              <div
                className="w-1.5 sm:w-2 bg-gradient-to-t from-teal-700 via-emerald-400 to-cyan-300 rounded-full transition-all duration-100 shadow-[0_0_18px_rgba(52,211,153,0.8)]"
                style={{
                  height: `${Math.max(32, 48 + activeVol * 115 + Math.sin(Date.now() / 220) * 10)}px`,
                }}
              />
              <div
                className="w-1.5 sm:w-2 bg-gradient-to-t from-emerald-800 via-emerald-500 to-emerald-300 rounded-full transition-all duration-100 shadow-[0_0_14px_rgba(52,211,153,0.7)]"
                style={{
                  height: `${Math.max(22, 32 + activeVol * 80 + Math.cos(Date.now() / 250) * 8)}px`,
                  opacity: sessionState === 'speaking' || sessionState === 'listening' ? 0.95 : 0.5,
                }}
              />
              <div
                className="w-1.5 sm:w-2 bg-gradient-to-t from-green-900 via-teal-600 to-emerald-400 rounded-full transition-all duration-100 shadow-[0_0_12px_rgba(52,211,153,0.5)]"
                style={{
                  height: `${Math.max(14, 20 + activeVol * 50)}px`,
                  opacity: sessionState === 'speaking' || sessionState === 'listening' ? 0.85 : 0.4,
                }}
              />
            </div>

            {/* High-Tech Display Typography */}
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white mb-1 leading-tight drop-shadow-[0_0_35px_rgba(16,185,129,0.8)]">
              {sessionState === 'disconnected'
                ? '"SAM\'S CORE IS READY"'
                : sessionState === 'connecting'
                ? '"Establishing Quantum Stream..."'
                : sessionState === 'listening'
                ? '"Listening to your command..."'
                : sessionState === 'speaking'
                ? '"Speaking with you..."'
                : sessionState === 'interrupted'
                ? '"Awaiting your voice..."'
                : '"Connection stalled..."'}
            </h2>

            <p className="text-emerald-200/80 text-xs sm:text-sm font-normal tracking-wide max-w-lg mb-2">
              {sessionState === 'disconnected'
                ? 'Speak anytime or switch to Chat tab to type commands and dispatch emails...'
                : sessionState === 'connecting'
                ? 'Establishing low-latency Gemini Live WebSocket stream...'
                : sessionState === 'listening'
                ? 'Speak naturally: "YouTube kholo", "Akshara advice", or "Yeh note Gmail par bhej do"'
                : sessionState === 'speaking'
                ? 'Streaming real-time 24kHz audio output...'
                : sessionState === 'interrupted'
                ? 'Sam paused. Awaiting your voice...'
                : 'Tap voice button to reconnect'}
            </p>

            {/* Central Holographic Female AI Assistant Avatar Visualizer */}
            <div className="w-full max-w-[340px] sm:max-w-[420px] my-1 flex items-center justify-center">
              <SamAvatarVisualizer
                state={sessionState}
                userVolume={userVolume}
                assistantVolume={assistantVolume}
                theme={currentTheme}
                streamer={liveSessionRef.current?.getStreamer() || null}
              />
            </div>
          </div>
        ) : (
          /* Sleek Parallel Unified Chat & Action Log Console */
          <div className="w-full max-w-3xl my-auto py-2">
            <UnifiedChatConsole
              messages={chatMessages}
              sessionState={sessionState}
              onSendMessage={handleSendMessage}
              onClearMessages={() => setChatMessages([])}
              userName={config.userName}
              defaultEmail={config.defaultEmail}
            />
          </div>
        )}
      </main>

      {/* Bottom Circular Frosted Glass Control Dock */}
      <div className="w-full pt-1 pb-3 z-30">
        <MainControlDock
          state={sessionState}
          isMuted={isMuted}
          theme={currentTheme}
          userVolume={userVolume}
          assistantVolume={assistantVolume}
          onToggleConnect={handleToggleConnect}
          onToggleMute={handleToggleMute}
          onInterrupt={handleInterrupt}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenHistory={() => setIsHistoryOpen(true)}
        />
      </div>

      {/* Bottom Diagnostics Bar with Dark Tactical HUD Matrix */}
      <div className="px-6 sm:px-12 py-2.5 border-t border-emerald-500/20 bg-slate-950/90 backdrop-blur-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 z-30 shadow-[inset_0_1px_0_rgba(52,211,153,0.2)]">
        <div className="max-w-md">
          <div className="text-[10px] uppercase tracking-widest text-emerald-400 mb-0.5 font-mono font-bold flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
            JARVIS // DIAGNOSTICS & GMAIL AUTOMATION
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-0.5 text-xs font-mono">
            <span className="text-emerald-400/70">LATENCY: <strong className="text-emerald-200 font-bold tracking-wide">{sessionState === 'disconnected' ? 'OFFLINE' : '14ms'}</strong></span>
            <span className="text-emerald-400/70">GMAIL: <strong className="text-emerald-200 font-bold tracking-wide">AUTO-SYNC</strong></span>
            <span className="text-emerald-400/70">ARC FREQ: <strong className="text-emerald-200 font-bold tracking-wide">24.0 KHZ</strong></span>
            <span className="text-emerald-400/70">TAB MODE: <strong className="text-emerald-200 font-bold tracking-wide">FRESH TAB</strong></span>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <div className="text-[10px] uppercase tracking-widest text-emerald-400 mb-0.5 font-mono font-bold">
            ACTION EXECUTION STATE
          </div>
          <div className="text-xs sm:text-sm font-mono text-emerald-100 font-medium drop-shadow-sm">
            {historyEvents.length > 0 && Date.now() - historyEvents[0].timestamp < 6000
              ? `Executed: ${historyEvents[0].tool}`
              : sessionState === 'speaking'
              ? 'Streaming real-time voice...'
              : sessionState === 'listening'
              ? 'Mic active — Ready for voice command'
              : sessionState === 'connecting'
              ? 'Connecting to Gemini Live API...'
              : 'Sam AI Ready (Voice + Text)'}
          </div>
        </div>
      </div>

      {/* Microphone Permission Modal Guide */}
      <MicPermissionModal
        isOpen={isMicModalOpen}
        theme={currentTheme}
        onClose={() => setIsMicModalOpen(false)}
        onRetry={handleRetryMic}
      />

      {/* Settings & Voice Customization Drawer */}
      <SettingsDrawer
        isOpen={isSettingsOpen}
        config={config}
        currentTheme={currentTheme}
        onClose={() => setIsSettingsOpen(false)}
        onUpdateConfig={setConfig}
      />

      {/* Live Tool Action History Drawer */}
      <ActionHistoryDrawer
        isOpen={isHistoryOpen}
        events={historyEvents}
        theme={currentTheme}
        onClose={() => setIsHistoryOpen(false)}
        onClear={() => setHistoryEvents([])}
      />

      {/* Photorealistic Desk & Dell Laptop Showcase Modal */}
      <AnimatePresence>
        {isDeskShowcaseOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-2xl">
            <div className="absolute inset-0" onClick={() => setIsDeskShowcaseOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.25 }}
              className="relative w-full max-w-4xl bg-slate-900/95 border border-white/20 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-[0_25px_70px_rgba(0,0,0,0.85)] z-10 flex flex-col gap-4 text-white"
            >
              {/* Modal Header & View Switcher */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-white/10 pb-3 gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                    <Laptop className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold tracking-tight text-white flex items-center gap-2">
                      SAM AI <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono">Executive Screen</span>
                    </h3>
                    <p className="text-xs text-slate-400">High-resolution professional executive laptop photograph</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="flex items-center p-1 rounded-xl bg-slate-950/60 border border-white/10 text-xs">
                    <button
                      type="button"
                      onClick={() => setSelectedShowcaseView('sam_ai')}
                      className={`px-3 py-1 rounded-lg transition-all ${
                        selectedShowcaseView === 'sam_ai'
                          ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 font-medium'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      SAM AI Screen
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedShowcaseView('xps_studio')}
                      className={`px-3 py-1 rounded-lg transition-all ${
                        selectedShowcaseView === 'xps_studio'
                          ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 font-medium'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Dell XPS Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedShowcaseView('desk_closeup')}
                      className={`px-3 py-1 rounded-lg transition-all ${
                        selectedShowcaseView === 'desk_closeup'
                          ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 font-medium'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      City Close-Up
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsDeskShowcaseOpen(false)}
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Showcase Image Frame */}
              <div className="relative w-full aspect-video rounded-xl sm:rounded-2xl overflow-hidden border border-white/15 bg-black/60 shadow-2xl group">
                <img
                  src={
                    selectedShowcaseView === 'sam_ai'
                      ? samAiScreenImg
                      : selectedShowcaseView === 'xps_studio'
                      ? xpsStudioMockupImg
                      : deskMockupImg
                  }
                  alt="SAM AI Executive Laptop Display"
                  className="w-full h-full object-cover select-none transition-all duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 p-3 sm:p-4 rounded-xl bg-slate-950/80 backdrop-blur-xl border border-white/15 text-xs text-slate-300 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                    <span>
                      {selectedShowcaseView === 'sam_ai'
                        ? 'SAM AI • Photorealistic Executive Persona • JARVIS Arc Green'
                        : selectedShowcaseView === 'xps_studio'
                        ? 'Dell XPS • Holographic Cyan Controls • Executive Stylus'
                        : 'Executive Stylus & Cyberpunk City Reflection UI'}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-cyan-300 hidden sm:inline">
                    SAM CORE GREEN • 24.0 KHZ
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

