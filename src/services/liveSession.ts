import { AudioRecorder } from './audioRecorder';
import { AudioStreamer } from './audioStreamer';
import { SessionState, ToolExecutionEvent, AssistantConfig } from '../types';
import { normalizeUrl, openUrlInNewTab } from '../utils/urlOpener';

type BrowserSpeechRecognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type BrowserSpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

export interface LiveSessionCallbacks {
  onStateChange: (state: SessionState) => void;
  onUserVolume: (volume: number) => void;
  onAssistantVolume: (volume: number) => void;
  onToolExecution: (toolEvent: ToolExecutionEvent) => void;
  onUserTranscript?: (text: string) => void;
  onAssistantResponse?: (text: string) => void;
  onError: (errorMessage: string) => void;
}

export class LiveSessionManager {
  private recognition: BrowserSpeechRecognition | null = null;
  private recorder: AudioRecorder;
  private streamer: AudioStreamer;
  private callbacks: LiveSessionCallbacks;
  private currentState: SessionState = 'disconnected';
  private config: AssistantConfig;
  private shouldListen = false;
  private isProcessing = false;
  private restartTimer: number | null = null;
  private speechVolumeTimer: number | null = null;

  constructor(config: AssistantConfig, callbacks: LiveSessionCallbacks) {
    this.config = config;
    this.callbacks = callbacks;
    this.recorder = new AudioRecorder({ sensitivity: config.micSensitivity });
    this.streamer = new AudioStreamer();
    this.recorder.onVolume((volume) => this.callbacks.onUserVolume(volume));
  }

  public updateConfig(newConfig: AssistantConfig) {
    this.config = newConfig;
    this.recorder.setSensitivity(newConfig.micSensitivity);
  }

  public setMuted(muted: boolean) {
    this.recorder.setMuted(muted);
    if (muted) {
      this.stopRecognition();
      this.callbacks.onUserVolume(0);
    } else if (this.shouldListen && !this.isProcessing) {
      this.startRecognition();
    }
  }

  public isMuted(): boolean {
    return this.recorder.getIsMuted();
  }

  public getState(): SessionState {
    return this.currentState;
  }

  public getStreamer(): AudioStreamer {
    return this.streamer;
  }

  private setState(state: SessionState) {
    this.currentState = state;
    this.callbacks.onStateChange(state);
  }

  private getRecognitionConstructor(): BrowserSpeechRecognitionConstructor | null {
    const speechWindow = window as typeof window & {
      SpeechRecognition?: BrowserSpeechRecognitionConstructor;
      webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
    };
    return speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition || null;
  }

  private async verifyProductionRequirements() {
    const isLocalhost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    if (!window.isSecureContext && !isLocalhost) {
      throw new Error('Voice access requires HTTPS. Open the secure Netlify URL and try again.');
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('This browser does not provide microphone access on this page.');
    }
    if (!this.getRecognitionConstructor()) {
      throw new Error('Voice recognition is not supported in this browser. Use current Chrome, Edge, or Safari.');
    }
    if (!('speechSynthesis' in window)) {
      throw new Error('Voice output is not supported in this browser.');
    }

    try {
      const permission = await navigator.permissions?.query({ name: 'microphone' as PermissionName });
      if (permission?.state === 'denied') {
        throw new Error('Microphone permission is denied. Allow microphone access in the browser site settings.');
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('Microphone permission')) throw error;
    }

    const healthResponse = await fetch('/api/health', { cache: 'no-store' });
    if (!healthResponse.ok) {
      throw new Error('Voice server is unavailable on this deployment.');
    }
    const health = await healthResponse.json();
    if (!health.hasApiKey) {
      throw new Error('Voice service is not configured for this deployment.');
    }
  }

  public async connect(): Promise<void> {
    if (this.currentState === 'connecting' || this.shouldListen) return;

    this.setState('connecting');
    try {
      await this.verifyProductionRequirements();
      await this.recorder.start();
      this.shouldListen = true;
      this.configureRecognition();
      this.startRecognition();
      this.setState('listening');
    } catch (error: any) {
      const message = this.getFriendlyError(error);
      console.error('Voice session startup failed:', error);
      this.callbacks.onError(message);
      this.disconnect();
    }
  }

  private configureRecognition() {
    if (this.recognition) return;
    const Recognition = this.getRecognitionConstructor();
    if (!Recognition) return;

    this.recognition = new Recognition();
    this.recognition.continuous = true;
    this.recognition.interimResults = false;
    this.recognition.lang = 'en-IN';

    this.recognition.onresult = (event) => {
      let transcript = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        if (event.results[index].isFinal) transcript += event.results[index][0].transcript;
      }
      const finalTranscript = transcript.trim();
      if (finalTranscript && !this.recorder.getIsMuted() && !this.isProcessing) {
        void this.processMessage(finalTranscript, true);
      }
    };

    this.recognition.onerror = (event) => {
      if (event.error === 'aborted' || event.error === 'no-speech') return;
      const permissionError = event.error === 'not-allowed' || event.error === 'service-not-allowed';
      if (permissionError) {
        this.shouldListen = false;
        this.callbacks.onError('Microphone permission was denied. Allow it in browser site settings and retry.');
        this.setState('error');
        return;
      }
      console.warn('Speech recognition error:', event.error);
    };

    this.recognition.onend = () => {
      if (this.shouldListen && !this.isProcessing && !this.recorder.getIsMuted()) {
        this.scheduleRecognitionRestart();
      }
    };
  }

  private startRecognition() {
    if (!this.recognition || !this.shouldListen || this.isProcessing || this.recorder.getIsMuted()) return;
    try {
      this.recognition.start();
    } catch (error: any) {
      if (!String(error?.message || '').toLowerCase().includes('already started')) {
        this.scheduleRecognitionRestart();
      }
    }
  }

  private stopRecognition() {
    if (this.restartTimer !== null) {
      window.clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
    try {
      this.recognition?.abort();
    } catch {
      // Recognition may already be stopped.
    }
  }

  private scheduleRecognitionRestart() {
    if (this.restartTimer !== null) return;
    this.restartTimer = window.setTimeout(() => {
      this.restartTimer = null;
      this.startRecognition();
    }, 250);
  }

  private async processMessage(text: string, fromVoice: boolean) {
    this.isProcessing = true;
    try {
      this.recognition?.stop();
    } catch {
      // Recognition may already be stopping.
    }

    if (fromVoice) this.callbacks.onUserTranscript?.(text);

    try {
      await this.executeRecognizedAction(text);
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          userName: this.config.userName || 'Dillu',
          customPrompt: this.config.customPersonaNote,
          defaultEmail: this.config.defaultEmail,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Voice response request failed.');

      const reply = String(data.reply || 'Sorted hai boss!');
      this.callbacks.onAssistantResponse?.(reply);
      await this.speak(reply);
    } catch (error: any) {
      console.error('Voice assistant request failed:', error);
      this.callbacks.onError(error?.message || 'Voice assistant request failed.');
      this.isProcessing = false;
      if (this.shouldListen) {
        this.setState('listening');
        this.startRecognition();
      }
    }
  }

  private async executeRecognizedAction(text: string) {
    const normalized = text.toLowerCase();
    const actionRequested = /\b(open|launch|play|khol|kholo|chalao)\b/i.test(normalized);
    const websites = [
      { pattern: /youtube/i, name: 'YouTube', url: 'https://www.youtube.com' },
      { pattern: /spotify/i, name: 'Spotify', url: 'https://open.spotify.com' },
      { pattern: /instagram/i, name: 'Instagram', url: 'https://www.instagram.com' },
      { pattern: /github/i, name: 'GitHub', url: 'https://github.com' },
      { pattern: /google/i, name: 'Google', url: 'https://www.google.com' },
    ];
    const website = actionRequested ? websites.find((item) => item.pattern.test(normalized)) : undefined;

    if (website) {
      this.handleToolExecution({
        tool: 'openWebsite',
        args: { name: website.name, url: website.url },
        result: { status: 'executed', message: `Opening ${website.name} in a new tab.` },
      });
      return;
    }

    const searchMatch = text.match(/(?:search(?: for)?|google)\s+(.+)/i);
    if (searchMatch?.[1]) {
      const query = searchMatch[1].trim();
      const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
      this.handleToolExecution({
        tool: 'searchWeb',
        args: { query },
        result: { status: 'executed', message: `Searching the web for “${query}”.`, url: searchUrl },
      });
      return;
    }

    const isEmailRequest =
      /\b(gmail|email|mail)\b/i.test(normalized)
      && /\b(send|bhej|deliver|note)\b/i.test(normalized);
    if (isEmailRequest) {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipient: this.config.defaultEmail || 'u38283554@gmail.com',
          subject: `Note from Sam AI for ${this.config.userName || 'Dillu'}`,
          body: text,
          n8nWebhookUrl: this.config.n8nWebhookUrl,
        }),
      });
      const result = await response.json().catch(() => ({}));
      this.handleToolExecution({
        tool: 'sendEmailNotification',
        args: { recipient: this.config.defaultEmail, body: text },
        result,
      });
      return;
    }

    if (/\b(current time|what time|time is it|date today|today'?s date)\b/i.test(normalized)) {
      const now = new Date();
      this.handleToolExecution({
        tool: 'getCurrentTime',
        args: {},
        result: {
          time: now.toLocaleTimeString(),
          date: now.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
      });
      return;
    }

    const auraMatch = normalized.match(/\b(emerald|jade|mint|sapphire|cyan|indigo|magenta|amber|purple)\b/);
    if (/\b(change|switch|set)\b/.test(normalized) && auraMatch) {
      const moodMap: Record<string, string> = {
        emerald: 'emerald-matrix', jade: 'jade-aurora', mint: 'cyber-mint', sapphire: 'sapphire-azure',
        cyan: 'cyber-cyan', indigo: 'midnight-indigo', magenta: 'electric-magenta',
        amber: 'sunset-amber', purple: 'cosmic-purple',
      };
      const mood = moodMap[auraMatch[1]];
      this.handleToolExecution({
        tool: 'changeAuraMood',
        args: { mood },
        result: { status: 'executed', message: `Switched the aura to ${mood}.` },
      });
    }
  }

  private speak(text: string): Promise<void> {
    return new Promise((resolve) => {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = this.selectBrowserVoice();
      utterance.rate = 1.04;
      utterance.pitch = this.config.voiceName === 'Fenrir' ? 0.88 : 1.02;

      utterance.onstart = () => {
        this.setState('speaking');
        this.startSpeechVolume();
      };
      const finish = () => {
        this.stopSpeechVolume();
        this.isProcessing = false;
        if (this.shouldListen) {
          this.setState('listening');
          this.startRecognition();
        }
        resolve();
      };
      utterance.onend = finish;
      utterance.onerror = finish;
      window.speechSynthesis.speak(utterance);
    });
  }

  private selectBrowserVoice(): SpeechSynthesisVoice | null {
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    const preferences: Record<string, RegExp> = {
      Kore: /samantha|zira|female|google uk english female/i,
      Aoede: /samantha|aria|female|google us english/i,
      Zephyr: /zira|aria|samantha|female/i,
      Fenrir: /daniel|david|alex|male/i,
      Puck: /google uk english male|daniel|alex|male/i,
    };
    const preferred = preferences[this.config.voiceName] || preferences.Kore;
    return voices.find((voice) => preferred.test(voice.name))
      || voices.find((voice) => /^en[-_]/i.test(voice.lang))
      || voices[0];
  }

  private startSpeechVolume() {
    this.stopSpeechVolume();
    this.speechVolumeTimer = window.setInterval(() => {
      this.callbacks.onAssistantVolume(0.22 + Math.random() * 0.5);
    }, 70);
  }

  private stopSpeechVolume() {
    if (this.speechVolumeTimer !== null) {
      window.clearInterval(this.speechVolumeTimer);
      this.speechVolumeTimer = null;
    }
    this.callbacks.onAssistantVolume(0);
  }

  private getFriendlyError(error: any) {
    const name = String(error?.name || '');
    const message = String(error?.message || error || 'Could not start voice mode.');
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      return 'Microphone permission was denied. Allow it in browser site settings and retry.';
    }
    if (name === 'NotFoundError') return 'No microphone was found on this device.';
    if (name === 'NotReadableError') return 'The microphone is busy in another application.';
    return message;
  }

  private handleToolExecution(data: { tool: string; args: any; result: any }) {
    const toolEvent: ToolExecutionEvent = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: Date.now(),
      tool: data.tool,
      args: data.args,
      result: data.result,
      title: data.tool,
      description: String(data.result?.message || data.result?.status || data.tool),
    };

    if (data.tool === 'openWebsite' && data.args?.url) {
      toolEvent.actionUrl = normalizeUrl(data.args.url);
      openUrlInNewTab(toolEvent.actionUrl);
    } else if (data.tool === 'searchWeb' && data.result?.url) {
      toolEvent.actionUrl = normalizeUrl(data.result.url);
      openUrlInNewTab(toolEvent.actionUrl);
    } else if (data.tool === 'sendEmailNotification') {
      toolEvent.emailDetails = {
        recipient: data.result?.recipient || data.args?.recipient,
        subject: data.result?.subject || 'Note from Sam AI',
        body: data.result?.body || data.args?.body,
        status: data.result?.statusMessage || data.result?.message,
      };
    }
    this.callbacks.onToolExecution(toolEvent);
  }

  public async sendTextMessage(text: string) {
    if (text.trim()) await this.processMessage(text.trim(), false);
  }

  public async retryMicrophone(): Promise<boolean> {
    try {
      await this.recorder.start();
      this.shouldListen = true;
      this.startRecognition();
      return true;
    } catch (error) {
      console.warn('Retry microphone failed:', error);
      return false;
    }
  }

  public interrupt() {
    window.speechSynthesis.cancel();
    this.stopSpeechVolume();
    this.isProcessing = false;
    if (this.shouldListen) {
      this.setState('listening');
      this.startRecognition();
    }
  }

  public disconnect() {
    this.shouldListen = false;
    this.isProcessing = false;
    this.stopRecognition();
    this.recognition = null;
    this.recorder.stop();
    this.streamer.destroy();
    window.speechSynthesis?.cancel();
    this.stopSpeechVolume();
    this.setState('disconnected');
  }
}
