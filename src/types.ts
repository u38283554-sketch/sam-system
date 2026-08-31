export type SessionState =
  | 'disconnected'
  | 'connecting'
  | 'listening'
  | 'speaking'
  | 'interrupted'
  | 'error';

export type AuraMood =
  | 'emerald-matrix'
  | 'jade-aurora'
  | 'cyber-mint'
  | 'sapphire-azure'
  | 'cyber-cyan'
  | 'midnight-indigo'
  | 'electric-magenta'
  | 'sunset-amber'
  | 'cosmic-purple';

export interface AuraTheme {
  id: AuraMood;
  name: string;
  primary: string;
  secondary: string;
  glow: string;
  bgGradient: string;
  orbGradient: [string, string, string];
  accentHex: string;
}

export interface ToolExecutionEvent {
  id: string;
  timestamp: number;
  tool: string;
  args: Record<string, any>;
  result: Record<string, any>;
  title: string;
  description: string;
  actionUrl?: string;
  emailDetails?: {
    recipient?: string;
    subject?: string;
    body?: string;
    status?: string;
  };
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  mode: 'text' | 'voice' | 'action';
  text: string;
  timestamp: number;
  toolEvent?: ToolExecutionEvent;
}

export interface VoiceOption {
  id: string;
  name: string;
  gender: string;
  style: string;
  description: string;
}

export interface AssistantConfig {
  userName: string;
  voiceName: string;
  auraMood: AuraMood;
  micSensitivity: number; // 0.5 to 2.0
  customPersonaNote: string;
  autoOpenUrls: boolean;
  n8nWebhookUrl?: string;
  defaultEmail?: string;
}

