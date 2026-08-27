import React, { useState, useEffect } from 'react';
import { Wifi, Volume2, Battery, ChevronUp, Bell, Search } from 'lucide-react';

interface WindowsTaskbarProps {
  onOpenApp?: (appName: string, url?: string) => void;
}

export const WindowsTaskbar: React.FC<WindowsTaskbarProps> = ({ onOpenApp }) => {
  const [timeStr, setTimeStr] = useState<string>('');
  const [dateStr, setDateStr] = useState<string>('');
  const [hoveredApp, setHoveredApp] = useState<string | null>(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })
      );
      setDateStr(
        `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const apps = [
    {
      id: 'edge',
      name: 'Microsoft Edge',
      url: 'https://www.bing.com',
      icon: (
        <svg viewBox="0 0 32 32" className="w-5 h-5 drop-shadow-md" fill="none">
          <circle cx="16" cy="16" r="14" fill="url(#edge-grad)" />
          <path
            d="M8 17c0-4.4 3.6-8 8-8 3.5 0 6.5 2.2 7.5 5.5-1.5-.5-3.5-.5-5 0-3 1-4.5 3.5-4.5 6.5 0 2.8 2.2 5 5 5 2.5 0 4.5-1.5 5.5-3.8C23 26 19.8 28 16 28 9.4 28 4 22.6 4 16c0-2.5.8-4.8 2.1-6.7C7.3 12.5 8 15 8 17z"
            fill="#ffffff"
            opacity="0.95"
          />
          <defs>
            <linearGradient id="edge-grad" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0078d4" />
              <stop offset="0.5" stopColor="#00bcf2" />
              <stop offset="1" stopColor="#00c781" />
            </linearGradient>
          </defs>
        </svg>
      ),
    },
    {
      id: 'chrome',
      name: 'Google Chrome',
      url: 'https://www.google.com',
      icon: (
        <svg viewBox="0 0 32 32" className="w-5 h-5 drop-shadow-md">
          <circle cx="16" cy="16" r="14" fill="#ffffff" />
          <path d="M16 4a12 12 0 0 1 10.4 6L16 16l-5.2-9A11.9 11.9 0 0 1 16 4z" fill="#EA4335" />
          <path d="M26.4 10A12 12 0 0 1 28 16a12 12 0 0 1-6 10.4L16 16l10.4-6z" fill="#FBBC05" />
          <path d="M22 26.4A12 12 0 0 1 16 28a12 12 0 0 1-10.4-6L16 16l6 10.4z" fill="#34A853" />
          <path d="M5.6 22A12 12 0 0 1 4 16a12 12 0 0 1 6-10.4L16 16 5.6 22z" fill="#4285F4" />
          <circle cx="16" cy="16" r="5.5" fill="#ffffff" />
          <circle cx="16" cy="16" r="4.2" fill="#1a73e8" />
        </svg>
      ),
    },
    {
      id: 'teams',
      name: 'Microsoft Teams',
      url: 'https://teams.microsoft.com',
      icon: (
        <svg viewBox="0 0 32 32" className="w-5 h-5 drop-shadow-md">
          <rect x="4" y="5" width="16" height="22" rx="3" fill="#5059C9" />
          <rect x="15" y="8" width="13" height="16" rx="2.5" fill="#7B83EB" />
          <circle cx="21.5" cy="13" r="2.5" fill="#ffffff" />
          <path d="M18 19c0-2 2.5-3 4-3s4 1 4 3v2h-8v-2z" fill="#ffffff" />
          <circle cx="12" cy="12" r="3.5" fill="#ffffff" />
          <path d="M7 21c0-2.8 3.5-4.2 5-4.2s5 1.4 5 4.2v3H7v-3z" fill="#ffffff" />
        </svg>
      ),
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      url: 'https://web.whatsapp.com',
      icon: (
        <svg viewBox="0 0 32 32" className="w-5 h-5 drop-shadow-md">
          <circle cx="16" cy="16" r="14" fill="#25D366" />
          <path
            d="M16 7a9 9 0 0 0-7.8 13.5L7 25l4.7-1.2A9 9 0 1 0 16 7zm4.7 12.8c-.2.6-1.2 1.1-1.7 1.1-.4 0-1 .2-3.2-.7-2.7-1.1-4.4-3.9-4.5-4.1-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.6-.4.9-.4h.6c.2 0 .5 0 .7.5.3.7.9 2.2.9 2.4 0 .2 0 .4-.1.6-.1.2-.2.4-.4.6-.2.2-.4.4-.2.7.3.5 1.2 2 2.6 3.2 1.8 1.6 3.3 2.1 3.8 2.3.4.2.7.2.9-.1.3-.4 1.1-1.3 1.4-1.8.3-.5.5-.4.9-.3.4.2 2.3 1.1 2.7 1.3.4.2.7.3.8.5.1.3.1 1.6-.1 2.2z"
            fill="#ffffff"
          />
        </svg>
      ),
    },
    {
      id: 'telegram',
      name: 'Telegram',
      url: 'https://web.telegram.org',
      icon: (
        <svg viewBox="0 0 32 32" className="w-5 h-5 drop-shadow-md">
          <circle cx="16" cy="16" r="14" fill="#229ED9" />
          <path
            d="M8.5 15.5l14-5.8c.6-.2 1.2.2 1 .8l-2.4 11.3c-.2.8-.7 1-1.3.6l-3.7-2.7-1.8 1.7c-.2.2-.4.4-.8.4l.3-3.8 6.9-6.2c.3-.3-.1-.4-.4-.2L11.8 18l-3.6-1.1c-.8-.2-.8-.8.3-1.4z"
            fill="#ffffff"
          />
        </svg>
      ),
    },
    {
      id: 'youtube',
      name: 'YouTube',
      url: 'https://www.youtube.com',
      icon: (
        <svg viewBox="0 0 32 32" className="w-5 h-5 drop-shadow-md">
          <rect x="4" y="8" width="24" height="16" rx="4" fill="#FF0000" />
          <polygon points="13,11 21,16 13,21" fill="#ffffff" />
        </svg>
      ),
    },
    {
      id: 'instagram',
      name: 'Instagram',
      url: 'https://www.instagram.com',
      icon: (
        <svg viewBox="0 0 32 32" className="w-5 h-5 drop-shadow-md">
          <defs>
            <radialGradient id="ig-grad" cx="30%" cy="100%" r="130%">
              <stop offset="0%" stopColor="#ffdf9e" />
              <stop offset="20%" stopColor="#ffc273" />
              <stop offset="40%" stopColor="#e56969" />
              <stop offset="70%" stopColor="#c13584" />
              <stop offset="90%" stopColor="#833ab4" />
              <stop offset="100%" stopColor="#5851db" />
            </radialGradient>
          </defs>
          <rect x="4" y="4" width="24" height="24" rx="7" fill="url(#ig-grad)" />
          <rect x="9" y="9" width="14" height="14" rx="4" fill="none" stroke="#ffffff" strokeWidth="2" />
          <circle cx="16" cy="16" r="3.5" fill="none" stroke="#ffffff" strokeWidth="2" />
          <circle cx="20.5" cy="11.5" r="1" fill="#ffffff" />
        </svg>
      ),
    },
    {
      id: 'explorer',
      name: 'File Explorer',
      url: undefined,
      icon: (
        <svg viewBox="0 0 32 32" className="w-5 h-5 drop-shadow-md">
          <path d="M5 8a2 2 0 0 1 2-2h6l2 2h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8z" fill="#FFA000" />
          <path d="M27 12H5v10a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V12z" fill="#FFCA28" />
          <rect x="8" y="14" width="16" height="8" rx="1" fill="#ECEFF1" opacity="0.9" />
          <rect x="10" y="16" width="6" height="4" rx="0.5" fill="#42A5F5" />
        </svg>
      ),
    },
    {
      id: 'store',
      name: 'Microsoft Store',
      url: undefined,
      icon: (
        <svg viewBox="0 0 32 32" className="w-5 h-5 drop-shadow-md">
          <rect x="6" y="9" width="20" height="17" rx="3" fill="#0078D4" />
          <path d="M11 9V6a5 5 0 0 1 10 0v3h-2V6a3 3 0 0 0-6 0v3h-2z" fill="#0078D4" />
          <rect x="10" y="14" width="5" height="5" fill="#00BCF2" />
          <rect x="17" y="14" width="5" height="5" fill="#00C781" />
          <rect x="10" y="20" width="5" height="4" fill="#FF8C00" />
          <rect x="17" y="20" width="5" height="4" fill="#E81123" />
        </svg>
      ),
    },
  ];

  const handleAppClick = (app: { name: string; url?: string }) => {
    if (app.url) {
      window.open(app.url, '_blank', 'noopener,noreferrer');
    }
    if (onOpenApp) {
      onOpenApp(app.name, app.url);
    }
  };

  return (
    <div
      id="windows-taskbar"
      className="w-full h-11 sm:h-12 bg-slate-950/80 backdrop-blur-2xl border-t border-white/10 flex items-center justify-between px-3 sm:px-4 z-40 select-none shadow-[0_-4px_25px_rgba(0,0,0,0.6)]"
      style={{
        background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.75) 0%, rgba(2, 6, 23, 0.92) 100%)',
      }}
    >
      {/* Left / Center-Left Windows Start & Pinned App Cluster */}
      <div className="flex items-center gap-1 sm:gap-1.5 mx-auto sm:mx-0">
        {/* Windows Start Button */}
        <button
          id="btn-win-start"
          type="button"
          className="group relative p-2 rounded-lg hover:bg-white/10 transition-all flex items-center justify-center focus:outline-none"
          title="Start"
        >
          <div className="grid grid-cols-2 gap-0.5 w-4.5 h-4.5 group-hover:scale-105 transition-transform">
            <div className="w-2 h-2 bg-[#00adef] rounded-xs shadow-[0_0_6px_rgba(0,173,239,0.5)]" />
            <div className="w-2 h-2 bg-[#00adef] rounded-xs shadow-[0_0_6px_rgba(0,173,239,0.5)]" />
            <div className="w-2 h-2 bg-[#00adef] rounded-xs shadow-[0_0_6px_rgba(0,173,239,0.5)]" />
            <div className="w-2 h-2 bg-[#00adef] rounded-xs shadow-[0_0_6px_rgba(0,173,239,0.5)]" />
          </div>
        </button>

        {/* Windows Search Bar Pill */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 rounded-full transition-all cursor-pointer text-slate-300 text-xs shadow-inner">
          <Search className="w-3.5 h-3.5 text-sky-400" />
          <span className="text-[11px] font-normal text-slate-300">Search</span>
        </div>

        {/* Pinned Applications Icons */}
        <div className="flex items-center gap-1 sm:gap-1 pl-1">
          {apps.map((app) => (
            <div key={app.id} className="relative">
              <button
                type="button"
                id={`taskbar-app-${app.id}`}
                onClick={() => handleAppClick(app)}
                onMouseEnter={() => setHoveredApp(app.name)}
                onMouseLeave={() => setHoveredApp(null)}
                className="relative p-1.5 sm:p-2 rounded-lg hover:bg-white/10 active:scale-95 transition-all flex items-center justify-center focus:outline-none group"
                title={app.name}
              >
                {app.icon}
                {/* Active Underline Pill Indicator for running app feeling */}
                {app.id === 'edge' || app.id === 'chrome' ? (
                  <div className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-3 h-0.5 bg-emerald-400 rounded-full shadow-[0_0_6px_#34d399]" />
                ) : null}
              </button>

              {/* Windows Tooltip Preview */}
              {hoveredApp === app.name && (
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-slate-900/95 border border-white/20 rounded-md text-[10px] text-white whitespace-nowrap shadow-xl pointer-events-none z-50 animate-fade-in backdrop-blur-md">
                  {app.name}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Right System Tray (Audio, Wifi, Battery, Clock, Notifications) */}
      <div className="hidden sm:flex items-center gap-2 text-slate-300">
        {/* Overflow icon */}
        <button
          type="button"
          className="p-1.5 hover:bg-white/10 rounded-md transition-colors text-slate-400 hover:text-white"
          title="Show hidden icons"
        >
          <ChevronUp className="w-3.5 h-3.5" />
        </button>

        {/* Quick status cluster */}
        <div className="flex items-center gap-2 px-2 py-1 hover:bg-white/10 rounded-md transition-colors cursor-pointer">
          <Wifi className="w-3.5 h-3.5 text-slate-300" />
          <Volume2 className="w-3.5 h-3.5 text-slate-300" />
          <Battery className="w-3.5 h-3.5 text-slate-300" />
        </div>

        {/* Language */}
        <div className="text-[11px] font-mono px-1.5 py-0.5 text-slate-400 hover:bg-white/10 rounded cursor-pointer">
          ENG
        </div>

        {/* Clock & Date */}
        <div className="flex flex-col items-end px-2 py-0.5 hover:bg-white/10 rounded-md transition-colors cursor-pointer leading-tight">
          <span className="text-[11px] font-medium text-slate-200 tracking-tight">{timeStr || '8:12 PM'}</span>
          <span className="text-[9px] text-slate-400 font-mono">{dateStr || '8/26/2026'}</span>
        </div>

        {/* Notification center */}
        <button
          type="button"
          className="relative p-1.5 hover:bg-white/10 rounded-md transition-colors text-slate-300"
          title="Notifications"
        >
          <Bell className="w-3.5 h-3.5" />
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-400" />
        </button>

        {/* Windows Show Desktop bar line */}
        <div className="w-1 h-5 border-l border-white/20 ml-1 hover:bg-white/20 transition-colors cursor-pointer" />
      </div>
    </div>
  );
};
