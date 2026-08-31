import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Send,
  Sparkles,
  ExternalLink,
  Mail,
  Search,
  Clock,
  Palette,
  Trash2,
  Copy,
  Check,
  Minimize2,
  Maximize2,
  Mic,
  MessageSquare,
  Bot,
  User,
  Zap,
} from 'lucide-react';
import { ChatMessage, ToolExecutionEvent, SessionState } from '../types';
import { openUrlInNewTab } from '../utils/urlOpener';

interface UnifiedChatConsoleProps {
  messages: ChatMessage[];
  sessionState: SessionState;
  onSendMessage: (text: string) => Promise<void> | void;
  onClearMessages: () => void;
  userName?: string;
  defaultEmail?: string;
}

export const UnifiedChatConsole: React.FC<UnifiedChatConsoleProps> = ({
  messages,
  sessionState,
  onSendMessage,
  onClearMessages,
  userName = 'Dillu',
  defaultEmail = 'u38283554@gmail.com',
}) => {
  const [inputText, setInputText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [filter, setFilter] = useState<'all' | 'chat' | 'actions'>('all');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, filter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSubmitting) return;

    const textToSend = inputText.trim();
    setInputText('');
    setIsSubmitting(true);

    try {
      await onSendMessage(textToSend);
    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setIsSubmitting(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const handleCopyChat = () => {
    const transcript = messages
      .map((m) => {
        const time = new Date(m.timestamp).toLocaleTimeString();
        if (m.mode === 'action' && m.toolEvent) {
          return `[${time}] [ACTION: ${m.toolEvent.tool}] ${m.toolEvent.title} - ${m.toolEvent.description}`;
        }
        const sender = m.sender === 'user' ? userName : 'Sam AI';
        return `[${time}] ${sender} (${m.mode}): ${m.text}`;
      })
      .join('\n');

    navigator.clipboard.writeText(transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredMessages = messages.filter((m) => {
    if (filter === 'chat') return m.mode === 'text' || m.mode === 'voice';
    if (filter === 'actions') return m.mode === 'action';
    return true;
  });

  const quickPrompts = [
    { label: '📧 Gmail par note bhejo', text: 'Sam, yeh note mere Gmail par bhej do' },
    { label: '🎬 YouTube kholo', text: 'YouTube open karo' },
    { label: '💬 Akshara advice', text: 'Akshara ne message kiya hai, kya reply karoon?' },
    { label: '🔥 Thoda roast kar', text: 'Sam thoda roast kar mujhe!' },
    { label: '🎵 Spotify open karo', text: 'Spotify open karo chill music ke liye' },
  ];

  return (
    <div
      id="unified-chat-console"
      className={`relative w-full transition-all duration-300 rounded-2xl bg-zinc-950/80 backdrop-blur-xl border border-emerald-500/25 shadow-2xl flex flex-col overflow-hidden ${
        isExpanded ? 'h-[620px]' : 'h-[440px]'
      }`}
      style={{
        boxShadow: '0 8px 32px -4px rgba(16, 185, 129, 0.15), 0 0 0 1px rgba(16, 185, 129, 0.15)',
      }}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-emerald-500/20 bg-zinc-900/60">
        <div className="flex items-center gap-2.5">
          <div className="relative flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <MessageSquare className="w-4 h-4" />
            <span
              className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ${
                sessionState === 'listening' || sessionState === 'speaking'
                  ? 'bg-emerald-400 animate-pulse'
                  : 'bg-zinc-500'
              }`}
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold tracking-wide text-zinc-100 uppercase">
                Unified Chat & Action Log
              </h3>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/30 text-emerald-300 font-mono">
                {sessionState === 'listening' ? 'VOICE + TEXT LIVE' : 'TEXT READY'}
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">
              Parallel voice & text stream • Gmail n8n automation active
            </p>
          </div>
        </div>

        {/* Filter and Control actions */}
        <div className="flex items-center gap-1.5">
          <div className="flex p-0.5 rounded-lg bg-zinc-800/80 border border-zinc-700/50 text-[11px]">
            <button
              onClick={() => setFilter('all')}
              className={`px-2 py-0.5 rounded-md transition-all ${
                filter === 'all'
                  ? 'bg-emerald-500/20 text-emerald-300 font-medium'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              All ({messages.length})
            </button>
            <button
              onClick={() => setFilter('chat')}
              className={`px-2 py-0.5 rounded-md transition-all ${
                filter === 'chat'
                  ? 'bg-emerald-500/20 text-emerald-300 font-medium'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Chat
            </button>
            <button
              onClick={() => setFilter('actions')}
              className={`px-2 py-0.5 rounded-md transition-all ${
                filter === 'actions'
                  ? 'bg-emerald-500/20 text-emerald-300 font-medium'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Actions
            </button>
          </div>

          <button
            onClick={handleCopyChat}
            title="Copy Chat Transcript"
            className="p-1.5 text-zinc-400 hover:text-emerald-300 hover:bg-zinc-800 rounded-lg transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            onClick={onClearMessages}
            title="Clear Chat History"
            className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            title={isExpanded ? 'Collapse' : 'Expand'}
            className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors"
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin scrollbar-thumb-zinc-800">
        {filteredMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-zinc-500 py-8">
            <div className="w-12 h-12 rounded-full bg-zinc-900 border border-emerald-500/20 flex items-center justify-center text-emerald-400/60 mb-3">
              <Zap className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-zinc-300">No messages in console yet</p>
            <p className="text-xs text-zinc-500 max-w-xs mt-1">
              Speak via voice or type a message below. Try asking Sam to open YouTube, email a note to Gmail, or give witty advice!
            </p>
          </div>
        ) : (
          filteredMessages.map((msg) => {
            const timeStr = new Date(msg.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });

            // Action / Tool Execution Card
            if (msg.mode === 'action' && msg.toolEvent) {
              return (
                <ActionCard
                  key={msg.id}
                  event={msg.toolEvent}
                  timeStr={timeStr}
                  defaultEmail={defaultEmail}
                />
              );
            }

            const isUser = msg.sender === 'user';

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar Icon */}
                <div
                  className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold border ${
                    isUser
                      ? 'bg-zinc-800 border-zinc-700 text-zinc-200'
                      : 'bg-emerald-950/80 border-emerald-500/40 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Message Bubble */}
                <div className={`max-w-[82%] space-y-1 ${isUser ? 'items-end' : 'items-start'}`}>
                  <div className="flex items-center gap-2 px-1">
                    <span className="text-[11px] font-medium text-zinc-400">
                      {isUser ? userName : 'Sam AI'}
                    </span>
                    <span className="text-[10px] text-zinc-500">{timeStr}</span>
                    <span
                      className={`text-[9px] uppercase px-1 py-0.2 rounded border ${
                        msg.mode === 'voice'
                          ? 'bg-amber-950/40 border-amber-500/30 text-amber-300'
                          : 'bg-zinc-800/80 border-zinc-700 text-zinc-400'
                      }`}
                    >
                      {msg.mode === 'voice' ? '🎙️ Voice' : '⌨️ Text'}
                    </span>
                  </div>

                  <div
                    className={`p-3 rounded-2xl text-sm leading-relaxed ${
                      isUser
                        ? 'bg-emerald-600/20 border border-emerald-500/30 text-zinc-100 rounded-tr-sm'
                        : 'bg-zinc-900/90 border border-zinc-800 text-zinc-200 rounded-tl-sm shadow-md'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Bar */}
      <div className="px-4 py-2 border-t border-zinc-800/60 bg-zinc-900/40 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold whitespace-nowrap flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-emerald-400" /> Quick:
        </span>
        {quickPrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => {
              setInputText(p.text);
              inputRef.current?.focus();
            }}
            className="whitespace-nowrap text-xs px-2.5 py-1 rounded-full bg-zinc-800/70 hover:bg-emerald-950/60 border border-zinc-700/60 hover:border-emerald-500/40 text-zinc-300 hover:text-emerald-300 transition-all"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Input Box & Action Row */}
      <form
        onSubmit={handleSubmit}
        className="p-3 border-t border-emerald-500/20 bg-zinc-900/80 flex items-center gap-2"
      >
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a message or command (e.g., 'Mail note to Gmail', 'YouTube open karo')..."
            className="w-full pl-4 pr-10 py-2.5 bg-zinc-950/90 border border-zinc-700/80 focus:border-emerald-500/70 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/40 transition-all"
          />
          {sessionState === 'listening' && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[10px] text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              Mic On
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={!inputText.trim() || isSubmitting}
          className={`px-4 py-2.5 rounded-xl font-medium text-sm flex items-center gap-2 transition-all shadow-lg ${
            inputText.trim() && !isSubmitting
              ? 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold shadow-emerald-500/20 active:scale-95'
              : 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700/50'
          }`}
        >
          {isSubmitting ? (
            <span className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <span>Send</span>
              <Send className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};

// Specialized Action Log Card Component
interface ActionCardProps {
  event: ToolExecutionEvent;
  timeStr: string;
  defaultEmail?: string;
}

const ActionCard: React.FC<ActionCardProps> = ({ event, timeStr, defaultEmail }) => {
  const isEmail = event.tool === 'sendEmailNotification';
  const isOpenWebsite = event.tool === 'openWebsite';
  const isSearch = event.tool === 'searchWeb';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="p-3.5 rounded-xl bg-zinc-900/90 border border-emerald-500/30 shadow-md space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className={`w-6 h-6 rounded-md flex items-center justify-center text-xs ${
              isEmail
                ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                : isOpenWebsite
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}
          >
            {isEmail ? (
              <Mail className="w-3.5 h-3.5" />
            ) : isOpenWebsite ? (
              <ExternalLink className="w-3.5 h-3.5" />
            ) : isSearch ? (
              <Search className="w-3.5 h-3.5" />
            ) : (
              <Zap className="w-3.5 h-3.5" />
            )}
          </div>
          <span className="text-xs font-semibold text-zinc-200">{event.title}</span>
        </div>
        <span className="text-[10px] text-zinc-500">{timeStr}</span>
      </div>

      <p className="text-xs text-zinc-400 leading-relaxed">{event.description}</p>

      {/* Email specifics */}
      {isEmail && event.emailDetails && (
        <div className="mt-2 p-2.5 rounded-lg bg-zinc-950/80 border border-zinc-800 space-y-1.5 text-xs">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-zinc-400">
              Recipient:{' '}
              <strong className="text-emerald-400 font-mono">
                {event.emailDetails.recipient || defaultEmail || 'u38283554@gmail.com'}
              </strong>
            </span>
            <span className="px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-300 text-[10px] font-medium border border-emerald-500/30">
              ⚡ n8n Webhook Sent
            </span>
          </div>
          {event.emailDetails.subject && (
            <p className="text-zinc-200 font-medium">Subject: {event.emailDetails.subject}</p>
          )}
          {event.emailDetails.body && (
            <div className="p-2 rounded bg-zinc-900 text-zinc-300 text-[11px] font-mono whitespace-pre-wrap max-h-24 overflow-y-auto">
              {event.emailDetails.body}
            </div>
          )}
        </div>
      )}

      {/* Action CTA buttons */}
      {event.actionUrl && (
        <div className="pt-1">
          <button
            onClick={() => openUrlInNewTab(event.actionUrl!)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-medium transition-all"
          >
            <span>Open in Fresh Tab</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </motion.div>
  );
};
