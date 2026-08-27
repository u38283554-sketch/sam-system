import { float32ToPcm16, arrayBufferToBase64, calculateRmsVolume, resampleAudio } from './audioUtils';

export class AudioRecorder {
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private processorNode: ScriptProcessorNode | null = null;
  private isRecording = false;
  private isMuted = false;
  private onAudioChunkCallback: ((base64Chunk: string) => void) | null = null;
  private onVolumeCallback: ((volume: number) => void) | null = null;
  private gainNode: GainNode | null = null;
  private sensitivity = 1.0;

  constructor(options?: { sensitivity?: number }) {
    if (options?.sensitivity) {
      this.sensitivity = options.sensitivity;
    }
  }

  public setSensitivity(sensitivity: number) {
    this.sensitivity = Math.max(0.2, Math.min(3.0, sensitivity));
    if (this.gainNode) {
      this.gainNode.gain.setValueAtTime(this.sensitivity, this.audioContext?.currentTime || 0);
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public onAudioChunk(cb: (base64Chunk: string) => void) {
    this.onAudioChunkCallback = cb;
  }

  public onVolume(cb: (volume: number) => void) {
    this.onVolumeCallback = cb;
  }

  public async start(): Promise<void> {
    if (this.isRecording) return;

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Your browser does not support audio recording or it is blocked by security policy.');
      }

      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      // Initialize AudioContext - some browsers enforce 44.1/48kHz native rate, we resample if needed
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.audioContext = new AudioCtx({ sampleRate: 16000 });

      this.sourceNode = this.audioContext.createMediaStreamSource(this.mediaStream);
      this.gainNode = this.audioContext.createGain();
      this.gainNode.gain.setValueAtTime(this.sensitivity, this.audioContext.currentTime);

      // Buffer size 2048 gives ~128ms packets at 16kHz for responsive low-latency streaming
      this.processorNode = this.audioContext.createScriptProcessor(2048, 1, 1);

      this.sourceNode.connect(this.gainNode);
      this.gainNode.connect(this.processorNode);
      this.processorNode.connect(this.audioContext.destination);

      this.processorNode.onaudioprocess = (e) => {
        if (!this.isRecording || this.isMuted) {
          if (this.onVolumeCallback) this.onVolumeCallback(0);
          return;
        }

        const inputChannelData = e.inputBuffer.getChannelData(0);
        const currentSampleRate = this.audioContext?.sampleRate || 16000;

        // Resample to 16000 if native context was forced to 44.1k/48k
        let pcmSamples = inputChannelData;
        if (currentSampleRate !== 16000) {
          pcmSamples = resampleAudio(inputChannelData, currentSampleRate, 16000);
        }

        // Calculate RMS volume for visualizer
        const volume = calculateRmsVolume(pcmSamples);
        if (this.onVolumeCallback) {
          this.onVolumeCallback(volume);
        }

        // Convert to PCM16 ArrayBuffer
        const pcm16Buffer = float32ToPcm16(pcmSamples);
        const base64Audio = arrayBufferToBase64(pcm16Buffer);

        if (this.onAudioChunkCallback && base64Audio) {
          this.onAudioChunkCallback(base64Audio);
        }
      };

      this.isRecording = true;
    } catch (error: any) {
      console.warn('Audio recording permission or initialization notice:', error?.name || error?.message || error);
      this.stop();
      throw error;
    }
  }

  public stop() {
    this.isRecording = false;

    if (this.processorNode) {
      try {
        this.processorNode.disconnect();
      } catch (e) {
        // ignore
      }
      this.processorNode = null;
    }

    if (this.gainNode) {
      try {
        this.gainNode.disconnect();
      } catch (e) {
        // ignore
      }
      this.gainNode = null;
    }

    if (this.sourceNode) {
      try {
        this.sourceNode.disconnect();
      } catch (e) {
        // ignore
      }
      this.sourceNode = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    if (this.audioContext && this.audioContext.state !== 'closed') {
      try {
        this.audioContext.close();
      } catch (e) {
        // ignore
      }
      this.audioContext = null;
    }

    if (this.onVolumeCallback) {
      this.onVolumeCallback(0);
    }
  }
}
