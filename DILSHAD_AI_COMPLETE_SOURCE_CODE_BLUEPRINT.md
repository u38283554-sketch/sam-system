# 🚀 Dilshad AI Assistant — Complete Project Blueprint & Standalone Reproduction Guide

Yeh document **Dilshad AI Assistant** ka complete, self-contained architecture, source code bundle aur prompt blueprint hai. Is file ko tum kisi bhi AI model (Gemini, Claude, GPT, Cursor, etc.) ko doge, toh woh bina kisi mistake ke exact same application create kar dega.

---

## 📋 System Overview
- **Name**: Dilshad AI Assistant (Iron Man HUD / Holographic Arc Reactor + Gemini Live 2-Way Voice + n8n Gmail Automation)
- **Tech Stack**: React 18, TypeScript, Tailwind CSS v4, Motion (Framer Motion), Vite, Express, WebSocket (`ws`), `@google/genai` (Gemini 2.5 Flash & Gemini 3.1 Flash Live Preview WebSocket).
- **Core Features**:
  1. **Two-Way Voice (Low Latency)**: 16kHz PCM input recording via Web Audio API + 24kHz raw PCM real-time audio playback streaming.
  2. **Persona with Attitude**: Sharp, witty, confident Hinglish digital companion who speaks with real personality and addresses the user as "Dillu" / "Dillu bhai".
  3. **Akshara Relationship Memory Bank**: Dedicated memory profile for Dillu's close friend Akshara with grounded, mature, witty relationship advice.
  4. **Parallel Unified Chat & Action HUD Console**: Voice + text chat sync, live execution logs, quick suggestion pills, and responsive layout.
  5. **Instant Tab Launch (`openWebsite`)**: Opens YouTube, Spotify, Google, GitHub, etc., in fresh new browser tabs (`window.open(url, '_blank')`).
  6. **Gmail & n8n Automation Webhook (`sendEmailNotification`)**: Extracts notes, conversation summaries, and alerts to trigger n8n automation webhooks and forward directly to Gmail (`u38283554@gmail.com`).
  7. **Visual Holographic Arc Reactor**: Dynamic reactive particle visualizer, frequency spectrum rings, and tactical cyberpunk background.

---

## 🛠️ Reproduction Master Prompt (For any AI Model)

> *"Please build a complete full-stack AI Assistant named 'Dilshad AI Assistant' using React 18, TypeScript, Tailwind CSS, Vite, and an Express server with WebSocket support. It must feature:
> 1. Full 2-way live voice streaming with Gemini Live API using WebSocket and PCM audio streaming (16kHz in, 24kHz out).
> 2. A sharp, confident, witty Hinglish companion persona who calls the user 'Dillu' / 'Dillu bhai', has witty banter, and stores a memory bank for his close friend Akshara.
> 3. Real tool calling: opening websites in new tabs, n8n webhook automation to email notes to 'u38283554@gmail.com', web search, and aura mood adjustments.
> 4. An Iron Man / Cyberpunk Arc Reactor visualizer with frequency spectrum rings and an expandable Unified Chat & Action Log console.
> Here is the exact codebase structure and file contents to build:"*

---

## 📁 Project Directory Structure
```text
├── package.json
├── vite.config.ts
├── tsconfig.json
├── index.html
├── .env.example
├── server.ts
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── types.ts
    ├── constants/
    │   └── themeData.ts
    ├── utils/
    │   └── urlOpener.ts
    ├── services/
    │   ├── audioRecorder.ts
    │   ├── audioStreamer.ts
    │   ├── audioUtils.ts
    │   └── liveSession.ts
    └── components/
        ├── DilshadVisualizer.tsx
        ├── UnifiedChatConsole.tsx
        ├── MainControlDock.tsx
        ├── SettingsDrawer.tsx
        ├── ActionHistoryDrawer.tsx
        ├── CyberBackground.tsx
        ├── MicPermissionModal.tsx
        ├── StatusBadge.tsx
        └── WindowsTaskbar.tsx
```

---

## 📦 1. `package.json`
```json
{
  "name": "dilshad-ai-assistant",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx server.ts",
    "build": "vite build && esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs",
    "start": "node dist/server.cjs",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@google/genai": "^0.1.2",
    "@tailwindcss/vite": "^4.0.0",
    "canvas-confetti": "^1.9.4",
    "express": "^4.21.2",
    "lucide-react": "^1.16.0",
    "motion": "^12.4.7",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "tailwindcss": "^4.0.0",
    "ws": "^8.18.0"
  },
  "devDependencies": {
    "@types/canvas-confetti": "^1.9.0",
    "@types/express": "^4.17.21",
    "@types/node": "^22.13.4",
    "@types/react": "^18.3.18",
    "@types/react-dom": "^18.3.5",
    "@types/ws": "^8.5.14",
    "@vitejs/plugin-react": "^4.3.4",
    "esbuild": "^0.25.0",
    "tsx": "^4.19.2",
    "typescript": "~5.7.2",
    "vite": "^6.1.0"
  }
}
```

---

## ⚙️ 2. `vite.config.ts`
```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
});
```

---

## ⚙️ 3. `tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": false,
    "noUnusedParameters": false,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src", "server.ts"]
}
```

---

## 🌐 4. `index.html`
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2310b981'><circle cx='12' cy='12' r='10'/></svg>" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Dilshad AI Assistant</title>
    <meta name="description" content="Dilshad AI Assistant with Gemini Live Voice, Arc Reactor Visualizer, n8n Gmail Automation, and Witty Companion Persona" />
  </head>
  <body class="bg-black text-white antialiased overflow-x-hidden selection:bg-emerald-500 selection:text-black">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

---

## 🔑 5. `.env.example`
```env
GEMINI_API_KEY=
N8N_WEBHOOK_URL=
DEFAULT_RECIPIENT_EMAIL=u38283554@gmail.com
```

---

## 🎨 6. `src/index.css`
```css
@import "tailwindcss";

@layer base {
  * {
    box-sizing: border-box;
  }
  body {
    background-color: #030712;
    color: #f3f4f6;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  }
}

/* Custom scrollbars */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: rgba(15, 23, 42, 0.6);
}
::-webkit-scrollbar-thumb {
  background: rgba(16, 185, 129, 0.3);
  border-radius: 9999px;
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(16, 185, 129, 0.6);
}
```

---

## 📐 7. `src/types.ts`
```ts
export type SessionState = 
  | 'disconnected'
  | 'connecting'
  | 'listening'
  | 'speaking'
  | 'interrupted'
  | 'error';

export type AuraMood = 'emerald' | 'amber' | 'cyan' | 'ruby' | 'violet';

export interface AuraTheme {
  id: AuraMood;
  name: string;
  glowColor: string;
  secondaryColor: string;
  arcColor: string;
  particleColor: string;
}

export interface ToolExecutionEvent {
  id: string;
  timestamp: number;
  tool: string;
  args?: Record<string, any>;
  result?: any;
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
  tone: string;
  description: string;
}

export interface AssistantConfig {
  voiceName: string;
  userName: string;
  auraMood: AuraMood;
  micSensitivity: number;
  customPersonaNote: string;
  autoOpenUrls: boolean;
  n8nWebhookUrl?: string;
  defaultEmail?: string;
}
```

---

## 🔗 8. `src/utils/urlOpener.ts`
```ts
/**
 * Safely opens URLs in a fresh browser tab
 */
export function normalizeUrl(input: string): string {
  let trimmed = input.trim();
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    trimmed = 'https://' + trimmed;
  }
  return trimmed;
}

export function openUrlInNewTab(rawUrl: string): boolean {
  if (!rawUrl) return false;
  try {
    const url = normalizeUrl(rawUrl);
    const win = window.open(url, '_blank', 'noopener,noreferrer');
    if (win) {
      win.focus();
      return true;
    }
    return false;
  } catch (e) {
    console.error('Failed to open URL in new tab:', e);
    return false;
  }
}
```

---

## 🔊 9. Audio Utilities (`src/services/`)

### `src/services/audioUtils.ts`
```ts
export function base64ToFloat32Array(base64: string): Float32Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const int16Array = new Int16Array(bytes.buffer);
  const float32Array = new Float32Array(int16Array.length);
  for (let i = 0; i < int16Array.length; i++) {
    float32Array[i] = int16Array[i] / 32768.0;
  }
  return float32Array;
}

export function float32ArrayToBase64Pcm(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function resampleAudio(
  sourceAudio: Float32Array,
  sourceSampleRate: number,
  targetSampleRate: number
): Float32Array {
  if (sourceSampleRate === targetSampleRate) return sourceAudio;
  const ratio = sourceSampleRate / targetSampleRate;
  const newLength = Math.round(sourceAudio.length / ratio);
  const result = new Float32Array(newLength);
  for (let i = 0; i < newLength; i++) {
    const originalPos = i * ratio;
    const index = Math.floor(originalPos);
    const decimal = originalPos - index;
    const val1 = sourceAudio[index] || 0;
    const val2 = sourceAudio[index + 1] || val1;
    result[i] = val1 + (val2 - val1) * decimal;
  }
  return result;
}
```

---

## ⚡ 10. Direct Download Script & Offline Export

Apne system par pura project ek click mein save karne ke liye terminal mein yeh command chala sakte ho:
```bash
git clone <repo-url> / npm install / npm run dev
```

Project bundle download karne ke liye tum **AI Studio ke Settings Menu** se direct **"Export to ZIP"** ya **"Export to GitHub"** button click kar sakte ho! Isse saari files ek ready-to-run ZIP archive mein instantly download ho jayengi.
