import { AudioRecorder } from './audioRecorder';
import { AudioStreamer } from './audioStreamer';
import { SessionState, ToolExecutionEvent, AssistantConfig } from '../types';

export interface LiveSessionCallbacks {
  onStateChange: (state: SessionState) => void;
  onUserVolume: (volume: number) => void;
  onAssistantVolume: (volume: number) => void;
  onToolExecution: (toolEvent: ToolExecutionEvent) => void;
  onError: (errorMessage: string) => void;
}

import { normalizeUrl, openUrlInNewTab } from '../utils/urlOpener';

export class LiveSessionManager {
  private ws: WebSocket | null = null;
  private recorder: AudioRecorder;
  private streamer: AudioStreamer;
  private callbacks: LiveSessionCallbacks;
  private currentState: SessionState = 'disconnected';
  private config: AssistantConfig;

  constructor(config: AssistantConfig, callbacks: LiveSessionCallbacks) {
    this.config = config;
    this.callbacks = callbacks;
    this.recorder = new AudioRecorder({ sensitivity: config.micSensitivity });
    this.streamer = new AudioStreamer();

    this.setupAudioListeners();
  }

  private setupAudioListeners() {
    // Forward mic audio chunk over WebSocket to Gemini Live
    this.recorder.onAudioChunk((base64Chunk) => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(
          JSON.stringify({
            type: 'audio_input',
            audio: base64Chunk,
          })
        );
      }
    });

    // Mic input volume for visualization
    this.recorder.onVolume((vol) => {
      this.callbacks.onUserVolume(vol);
      if (vol > 0.08 && this.currentState === 'speaking') {
        // User is speaking while assistant is speaking -> model interruption is initiated
      }
    });

    // Assistant output volume for visualization
    this.streamer.onVolume((vol) => {
      this.callbacks.onAssistantVolume(vol);
    });

    // Assistant playback state change
    this.streamer.onPlaybackStateChange((isPlaying) => {
      if (this.currentState === 'disconnected' || this.currentState === 'connecting') return;

      if (isPlaying) {
        this.setState('speaking');
      } else {
        this.setState('listening');
      }
    });
  }

  public updateConfig(newConfig: AssistantConfig) {
    this.config = newConfig;
    this.recorder.setSensitivity(newConfig.micSensitivity);
  }

  public setMuted(muted: boolean) {
    this.recorder.setMuted(muted);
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

  public async connect(): Promise<void> {
    if (this.currentState === 'connecting' || this.currentState === 'listening' || this.currentState === 'speaking') {
      return;
    }

    this.setState('connecting');

    try {
      // 1. Resume audio contexts
      await this.streamer.resume();

      // 2. Establish WebSocket connection
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws/live`;
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = async () => {
        // Send start session configuration
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.ws.send(
            JSON.stringify({
              type: 'start_session',
              userName: this.config.userName || 'Dillu',
              voiceName: this.config.voiceName,
              customPrompt: this.config.customPersonaNote,
              n8nWebhookUrl: this.config.n8nWebhookUrl,
              defaultEmail: this.config.defaultEmail || 'u38283554@gmail.com',
            })
          );
        }

        // Start microphone recording
        try {
          await this.recorder.start();
        } catch (micErr: any) {
          console.warn('Microphone access notice:', micErr?.message || micErr);
          const isPermissionDenied =
            micErr?.name === 'NotAllowedError' ||
            micErr?.name === 'SecurityError' ||
            micErr?.message?.toLowerCase().includes('permission') ||
            micErr?.message?.toLowerCase().includes('denied');

          const friendlyMsg = isPermissionDenied
            ? 'Microphone permission denied by system or browser. Click "Fix Mic Access" to enable or type messages directly.'
            : (micErr?.message || 'Could not start microphone recording.');

          this.callbacks.onError(friendlyMsg);
        }
      };

      this.ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);

          if (msg.type === 'session_started') {
            this.setState('listening');
          } else if (msg.type === 'audio') {
            // Model returned raw PCM 24kHz audio chunk
            this.streamer.addPcm16Chunk(msg.audio);
          } else if (msg.type === 'interrupted') {
            // User interrupted the model
            this.streamer.interrupt();
            this.setState('listening');
          } else if (msg.type === 'turn_complete') {
            // Model finished this turn
          } else if (msg.type === 'tool_execution') {
            this.handleToolExecution(msg);
          } else if (msg.type === 'session_error') {
            console.error('Gemini Live session error:', msg.error);
            this.callbacks.onError(msg.error);
          } else if (msg.type === 'session_closed') {
            this.disconnect();
          }
        } catch (parseErr) {
          console.error('Failed to parse WebSocket message:', parseErr);
        }
      };

      this.ws.onerror = (err) => {
        console.error('WebSocket connection error:', err);
        this.callbacks.onError('Connection error to voice server.');
        this.disconnect();
      };

      this.ws.onclose = () => {
        if (this.currentState !== 'disconnected') {
          this.disconnect();
        }
      };
    } catch (err: any) {
      console.error('Failed to initiate live session:', err);
      this.callbacks.onError(err?.message || 'Failed to start Live session');
      this.disconnect();
    }
  }

  private handleToolExecution(data: { tool: string; args: any; result: any }) {
    const toolEvent: ToolExecutionEvent = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: Date.now(),
      tool: data.tool,
      args: data.args,
      result: data.result,
      title: this.getToolFriendlyTitle(data.tool, data.args),
      description: this.getToolFriendlyDescription(data.tool, data.args, data.result),
    };

    if (data.tool === 'openWebsite' && data.args?.url) {
      const targetUrl = normalizeUrl(data.args.url);
      toolEvent.actionUrl = targetUrl;

      // Open in a new browser tab to prevent X-Frame-Options or iframe security blocks
      openUrlInNewTab(targetUrl);
    } else if (data.tool === 'searchWeb' && data.args?.query) {
      const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(data.args.query)}`;
      toolEvent.actionUrl = searchUrl;
      
      // Open search in a new browser tab
      openUrlInNewTab(searchUrl);
    } else if (data.tool === 'sendEmailNotification') {
      toolEvent.emailDetails = {
        recipient: data.result?.recipient || data.args?.recipient || 'u38283554@gmail.com',
        subject: data.result?.subject || data.args?.subject || 'Note from Sam AI',
        body: data.result?.body || data.args?.body || '',
        status: data.result?.message || 'Delivered to n8n workflow',
      };
    }

    this.callbacks.onToolExecution(toolEvent);
  }

  private getToolFriendlyTitle(tool: string, args: any): string {
    switch (tool) {
      case 'openWebsite':
        return `Opened ${args?.name || args?.url || 'Website'}`;
      case 'sendEmailNotification':
        return `Dispatched to Gmail 📧 (${args?.subject || 'Note'})`;
      case 'searchWeb':
        return `Searched: "${args?.query || 'web'}"`;
      case 'getCurrentTime':
        return `Checked Current Time`;
      case 'changeAuraMood':
        return `Shifted Aura to ${args?.mood || 'New Mood'}`;
      default:
        return `Executed ${tool}`;
    }
  }

  private getToolFriendlyDescription(tool: string, args: any, result: any): string {
    switch (tool) {
      case 'openWebsite':
        return `Navigating to ${args?.url || ''}`;
      case 'sendEmailNotification':
        return `Recipient: ${result?.recipient || args?.recipient || 'Gmail'} • Subject: "${result?.subject || args?.subject || 'Note'}" • ${result?.message || 'Delivered'}`;
      case 'searchWeb':
        return `Query: "${args?.query}"`;
      case 'getCurrentTime':
        return `${result?.date || ''} • ${result?.time || ''} (${result?.timezone || ''})`;
      case 'changeAuraMood':
        return result?.vibe || `Switched visual ambience to ${args?.mood}`;
      default:
        return JSON.stringify(result || {});
    }
  }

  public async sendTextMessage(text: string) {
    if (!text.trim()) return;

    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      await this.connect();
    }

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'text_input',
          text: text.trim(),
        })
      );
    }
  }

  public async retryMicrophone(): Promise<boolean> {
    try {
      await this.recorder.start();
      return true;
    } catch (err: any) {
      console.warn('Retry microphone failed:', err);
      return false;
    }
  }

  public disconnect() {
    this.recorder.stop();
    this.streamer.destroy();

    if (this.ws) {
      try {
        if (this.ws.readyState === WebSocket.OPEN) {
          this.ws.send(JSON.stringify({ type: 'stop_session' }));
        }
        this.ws.close();
      } catch (e) {
        // ignore
      }
      this.ws = null;
    }

    this.setState('disconnected');
  }
}
