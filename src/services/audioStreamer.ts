import { base64ToArrayBuffer, pcm16ToFloat32, calculateRmsVolume } from './audioUtils';

export class AudioStreamer {
  private audioContext: AudioContext | null = null;
  private analyserNode: AnalyserNode | null = null;
  private gainNode: GainNode | null = null;
  private nextStartTime = 0;
  private activeSources: Set<AudioBufferSourceNode> = new Set();
  private isPlaying = false;
  private onPlaybackStateChangeCallback: ((isPlaying: boolean) => void) | null = null;
  private onVolumeCallback: ((volume: number) => void) | null = null;
  private volumeCheckInterval: number | null = null;

  constructor() {}

  public init() {
    if (!this.audioContext || this.audioContext.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      // 24kHz is the native output sample rate for Gemini Live API audio
      this.audioContext = new AudioCtx({ sampleRate: 24000 });

      this.analyserNode = this.audioContext.createAnalyser();
      this.analyserNode.fftSize = 256;
      this.analyserNode.smoothingTimeConstant = 0.8;

      this.gainNode = this.audioContext.createGain();
      this.gainNode.gain.setValueAtTime(1.0, this.audioContext.currentTime);

      this.gainNode.connect(this.analyserNode);
      this.analyserNode.connect(this.audioContext.destination);

      this.startVolumeMonitoring();
    }
  }

  public onPlaybackStateChange(cb: (isPlaying: boolean) => void) {
    this.onPlaybackStateChangeCallback = cb;
  }

  public onVolume(cb: (volume: number) => void) {
    this.onVolumeCallback = cb;
  }

  public async resume(): Promise<void> {
    this.init();
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  public addPcm16Chunk(base64Chunk: string) {
    this.init();
    if (!this.audioContext || !this.gainNode) return;

    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume().catch((err) => console.error('AudioContext resume failed:', err));
    }

    try {
      const pcmBuffer = base64ToArrayBuffer(base64Chunk);
      const float32Samples = pcm16ToFloat32(pcmBuffer);

      if (float32Samples.length === 0) return;

      const audioBuffer = this.audioContext.createBuffer(1, float32Samples.length, 24000);
      audioBuffer.copyToChannel(float32Samples, 0);

      const sourceNode = this.audioContext.createBufferSource();
      sourceNode.buffer = audioBuffer;
      sourceNode.connect(this.gainNode);

      const currentTime = this.audioContext.currentTime;
      // Schedule gapless playback: start either at the end of the previous chunk or now
      const startTime = Math.max(currentTime, this.nextStartTime);
      sourceNode.start(startTime);
      this.nextStartTime = startTime + audioBuffer.duration;

      this.activeSources.add(sourceNode);
      this.updatePlayingState(true);

      sourceNode.onended = () => {
        this.activeSources.delete(sourceNode);
        if (this.activeSources.size === 0) {
          this.updatePlayingState(false);
        }
      };
    } catch (err) {
      console.error('Error queuing audio playback chunk:', err);
    }
  }

  public interrupt() {
    // Immediately stop all queued and currently playing sources
    this.activeSources.forEach((source) => {
      try {
        source.stop();
        source.disconnect();
      } catch (e) {
        // already stopped
      }
    });
    this.activeSources.clear();

    if (this.audioContext) {
      this.nextStartTime = this.audioContext.currentTime;
    } else {
      this.nextStartTime = 0;
    }

    this.updatePlayingState(false);
  }

  private updatePlayingState(playing: boolean) {
    if (this.isPlaying !== playing) {
      this.isPlaying = playing;
      if (this.onPlaybackStateChangeCallback) {
        this.onPlaybackStateChangeCallback(playing);
      }
    }
  }

  public getAnalyserData(): Uint8Array | null {
    if (!this.analyserNode) return null;
    const data = new Uint8Array(this.analyserNode.frequencyBinCount);
    this.analyserNode.getByteFrequencyData(data);
    return data;
  }

  public getWaveformData(): Uint8Array | null {
    if (!this.analyserNode) return null;
    const data = new Uint8Array(this.analyserNode.fftSize);
    this.analyserNode.getByteTimeDomainData(data);
    return data;
  }

  private startVolumeMonitoring() {
    if (this.volumeCheckInterval) return;

    this.volumeCheckInterval = window.setInterval(() => {
      if (!this.analyserNode || !this.isPlaying) {
        if (this.onVolumeCallback) this.onVolumeCallback(0);
        return;
      }

      const buffer = new Uint8Array(this.analyserNode.frequencyBinCount);
      this.analyserNode.getByteFrequencyData(buffer);

      let sum = 0;
      for (let i = 0; i < buffer.length; i++) {
        sum += buffer[i];
      }
      const avg = sum / buffer.length;
      const normalized = Math.min(1, (avg / 128.0) * 1.5);

      if (this.onVolumeCallback) {
        this.onVolumeCallback(normalized);
      }
    }, 50);
  }

  public destroy() {
    this.interrupt();

    if (this.volumeCheckInterval) {
      clearInterval(this.volumeCheckInterval);
      this.volumeCheckInterval = null;
    }

    if (this.audioContext && this.audioContext.state !== 'closed') {
      try {
        this.audioContext.close();
      } catch (e) {
        // ignore
      }
      this.audioContext = null;
    }

    this.analyserNode = null;
    this.gainNode = null;
  }
}
