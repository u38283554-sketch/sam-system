/**
 * Converts a Float32Array from AudioContext to a 16-bit PCM ArrayBuffer (Little Endian).
 */
export function float32ToPcm16(float32Array: Float32Array): ArrayBuffer {
  const buffer = new ArrayBuffer(float32Array.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32Array.length; i++) {
    // Clamp to [-1.0, 1.0]
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    // Scale to 16-bit signed integer range
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return buffer;
}

/**
 * Encodes an ArrayBuffer to a standard base64 string.
 */
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

/**
 * Decodes a base64 string to an ArrayBuffer.
 */
export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Converts 16-bit PCM ArrayBuffer to Float32Array for Web Audio API playback.
 */
export function pcm16ToFloat32(pcmBuffer: ArrayBuffer): Float32Array {
  const int16Array = new Int16Array(pcmBuffer);
  const float32Array = new Float32Array(int16Array.length);
  for (let i = 0; i < int16Array.length; i++) {
    float32Array[i] = int16Array[i] / 32768.0;
  }
  return float32Array;
}

/**
 * Calculates RMS volume level (0.0 to 1.0) of audio sample array.
 */
export function calculateRmsVolume(samples: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += samples[i] * samples[i];
  }
  const rms = Math.sqrt(sum / samples.length);
  // Apply non-linear scale for human perception
  return Math.min(1, rms * 4.5);
}

/**
 * Linear interpolation resampling for matching sample rates if hardware is locked.
 */
export function resampleAudio(
  sourceData: Float32Array,
  sourceSampleRate: number,
  targetSampleRate: number
): Float32Array {
  if (sourceSampleRate === targetSampleRate) return sourceData;

  const ratio = sourceSampleRate / targetSampleRate;
  const newLength = Math.round(sourceData.length / ratio);
  const result = new Float32Array(newLength);

  for (let i = 0; i < newLength; i++) {
    const originPos = i * ratio;
    const index = Math.floor(originPos);
    const fraction = originPos - index;

    const sample1 = sourceData[index] || 0;
    const sample2 = sourceData[index + 1] || sample1;

    result[i] = sample1 + (sample2 - sample1) * fraction;
  }

  return result;
}
