import { MelodyNote } from '../types/game';

const SAMPLE_RATE = 24000;

export interface RenderMelodyOptions {
  includeChords: boolean;
  includeBass: boolean;
  isFlop: boolean;
  masterGain?: number;
}

export type SfxKind = 'click' | 'ding' | 'tick' | 'success' | 'scratch';

/**
 * Cozy late-night piano progression (Am7 -> Fmaj7 -> Cmaj7 -> G) for TITLE & VN_STORY
 */
export const BGM_STORY: MelodyNote[] = [
  { freq: 440.0, duration: 0.5, chord: [220, 261.63, 329.63], bass: 110 },
  { freq: 523.25, duration: 0.5 },
  { freq: 659.25, duration: 0.5 },
  { freq: 587.33, duration: 0.5 },
  { freq: 523.25, duration: 0.5, chord: [174.61, 220, 261.63], bass: 87.31 },
  { freq: 440.0, duration: 0.5 },
  { freq: 392.0, duration: 0.5 },
  { freq: 440.0, duration: 0.5 },
  { freq: 392.0, duration: 0.5, chord: [130.81, 164.81, 196], bass: 65.41 },
  { freq: 523.25, duration: 0.5 },
  { freq: 493.88, duration: 0.5 },
  { freq: 392.0, duration: 0.5 },
  { freq: 392.0, duration: 0.5, chord: [196, 246.94, 293.66], bass: 98 },
  { freq: 440.0, duration: 0.5 },
  { freq: 493.88, duration: 0.5 },
  { freq: 392.0, duration: 0.5 },
];

/**
 * Upbeat studio Rhodes & bass groove (Fmaj7 -> G6 -> Em7 -> Am7) for SCHEDULE & SONG_SELECT
 */
export const BGM_SCHEDULE: MelodyNote[] = [
  { freq: 349.23, duration: 0.4, chord: [174.61, 220, 261.63], bass: 87.31 },
  { freq: 440.0, duration: 0.4 },
  { freq: 523.25, duration: 0.4 },
  { freq: 440.0, duration: 0.4 },
  { freq: 392.0, duration: 0.4, chord: [196, 246.94, 293.66], bass: 98 },
  { freq: 493.88, duration: 0.4 },
  { freq: 587.33, duration: 0.4 },
  { freq: 493.88, duration: 0.4 },
  { freq: 329.63, duration: 0.4, chord: [164.81, 196, 246.94], bass: 82.41 },
  { freq: 392.0, duration: 0.4 },
  { freq: 493.88, duration: 0.4 },
  { freq: 392.0, duration: 0.4 },
  { freq: 440.0, duration: 0.4, chord: [220, 261.63, 329.63], bass: 110 },
  { freq: 523.25, duration: 0.4 },
  { freq: 659.25, duration: 0.4 },
  { freq: 523.25, duration: 0.4 },
];

/**
 * Gentle music-box cadence for ENDING screen
 */
export const BGM_ENDING: MelodyNote[] = [
  { freq: 523.25, duration: 0.55, chord: [130.81, 164.81, 196], bass: 65.41 },
  { freq: 493.88, duration: 0.55 },
  { freq: 440.0, duration: 0.65, chord: [220, 261.63, 329.63], bass: 110 },
  { freq: 392.0, duration: 0.55 },
  { freq: 349.23, duration: 0.55, chord: [174.61, 220, 261.63], bass: 87.31 },
  { freq: 392.0, duration: 0.55 },
  { freq: 440.0, duration: 0.65, chord: [196, 246.94, 293.66], bass: 98 },
  { freq: 392.0, duration: 0.65 },
  { freq: 329.63, duration: 0.6, chord: [130.81, 164.81, 196], bass: 65.41 },
  { freq: 293.66, duration: 0.6 },
  { freq: 261.63, duration: 1.1, chord: [130.81, 164.81, 196], bass: 65.41 },
];

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

export function encodePcmToWav(samples: Float32Array, sampleRate = SAMPLE_RATE): Uint8Array {
  const numSamples = samples.length;
  const dataByteLength = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataByteLength, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const limited = Math.tanh(samples[i] * 1.35) * 0.88;
    const clamped = Math.max(-1, Math.min(1, limited));
    view.setInt16(offset, Math.round(clamped * 32767), true);
    offset += 2;
  }

  return new Uint8Array(buffer);
}

function addVoice(
  buf: Float32Array,
  startSample: number,
  durSamples: number,
  freq: number,
  gain: number,
  mode: 'lead' | 'chord' | 'bass' | 'flop',
): void {
  if (freq <= 0 || durSamples <= 0) return;
  const attack = Math.min(durSamples * 0.2, Math.floor(SAMPLE_RATE * 0.008));
  const twoPi = Math.PI * 2;
  const end = Math.min(buf.length, startSample + durSamples);

  for (let idx = startSample; idx < end; idx++) {
    const n = idx - startSample;
    const t = n / SAMPLE_RATE;

    let env = 1;
    if (n < attack) {
      env = n / Math.max(1, attack);
    } else if (mode === 'lead' || mode === 'flop') {
      env = Math.exp(-t * 2.8);
    } else if (mode === 'chord') {
      env = Math.exp(-t * 1.6);
    } else {
      env = Math.exp(-t * 2.1);
    }

    // Smooth 12ms tail fade-out to avoid zero-crossing clicks
    const remaining = end - idx;
    const releaseSamples = Math.floor(SAMPLE_RATE * 0.012);
    if (remaining < releaseSamples) {
      env *= remaining / releaseSamples;
    }

    let instFreq = freq;
    if (mode === 'flop') {
      // Dramatic detune + wobble for voice-crack flop effect
      instFreq = freq * (1 + 0.065 * Math.sin(t * 26) - 0.08 * Math.min(1, t));
    }

    const phase = twoPi * instFreq * t;
    let sample = 0;
    if (mode === 'lead') {
      sample =
        1.0 * Math.sin(phase) +
        0.48 * Math.sin(phase * 2) +
        0.24 * Math.sin(phase * 3) +
        0.11 * Math.sin(phase * 4);
      sample *= 0.56;
    } else if (mode === 'chord') {
      sample = 0.7 * Math.sin(phase) + 0.35 * Math.sin(phase * 2);
      sample *= 0.65;
    } else if (mode === 'bass') {
      // Strong 2x/3x harmonics so low bass is audible on phone speakers
      sample =
        0.6 * Math.sin(phase) +
        0.5 * Math.sin(phase * 2) +
        0.25 * Math.sin(phase * 3);
      sample *= 0.72;
    } else {
      // Harsh buzz for flop
      sample =
        0.85 * Math.sin(phase) +
        0.55 * Math.sin(phase * 2) +
        0.4 * Math.sin(phase * 3) +
        0.3 * Math.sin(phase * 5);
      sample *= 0.5;
    }

    buf[idx] += sample * gain * env;
  }
}

export function renderMelodyToWavBytes(
  notes: MelodyNote[],
  options: RenderMelodyOptions,
): Uint8Array {
  const totalSeconds = notes.reduce((acc, n) => acc + n.duration, 0) + 0.35;
  const totalSamples = Math.max(1, Math.ceil(totalSeconds * SAMPLE_RATE));
  const buf = new Float32Array(totalSamples);
  const master = options.masterGain ?? 0.62;

  let cursorSample = 0;
  notes.forEach((note, index) => {
    const durSamples = Math.max(1, Math.round(note.duration * SAMPLE_RATE));
    const isCrackHalf =
      options.isFlop && index >= Math.floor(notes.length / 2);

    addVoice(
      buf,
      cursorSample,
      Math.round(durSamples * 1.15),
      note.freq,
      0.52 * master,
      isCrackHalf ? 'flop' : 'lead',
    );

    if (options.includeChords && note.chord && !options.isFlop) {
      const chordDur = Math.round(durSamples * 1.85);
      note.chord.forEach((cFreq) => {
        addVoice(buf, cursorSample, chordDur, cFreq, 0.19 * master, 'chord');
      });
    }

    if (options.includeBass && note.bass && !options.isFlop) {
      const bassDur = Math.round(durSamples * 1.65);
      addVoice(buf, cursorSample, bassDur, note.bass, 0.34 * master, 'bass');
    }

    cursorSample += durSamples;
  });

  return encodePcmToWav(buf, SAMPLE_RATE);
}

export function renderSfxToWavBytes(kind: SfxKind): Uint8Array {
  if (kind === 'click') {
    const dur = 0.065;
    const buf = new Float32Array(Math.ceil(dur * SAMPLE_RATE));
    addVoice(buf, 0, buf.length, 760, 0.45, 'lead');
    addVoice(buf, 0, buf.length, 1140, 0.22, 'chord');
    return encodePcmToWav(buf, SAMPLE_RATE);
  }

  if (kind === 'tick') {
    const dur = 0.075;
    const buf = new Float32Array(Math.ceil(dur * SAMPLE_RATE));
    addVoice(buf, 0, buf.length, 980, 0.42, 'lead');
    return encodePcmToWav(buf, SAMPLE_RATE);
  }

  if (kind === 'ding') {
    return renderMelodyToWavBytes(
      [
        { freq: 523.25, duration: 0.1 },
        { freq: 659.25, duration: 0.11 },
        { freq: 783.99, duration: 0.24 },
      ],
      { includeChords: false, includeBass: false, isFlop: false, masterGain: 0.72 },
    );
  }

  if (kind === 'success') {
    return renderMelodyToWavBytes(
      [
        { freq: 392.0, duration: 0.1, chord: [261.63, 329.63] },
        { freq: 523.25, duration: 0.1 },
        { freq: 659.25, duration: 0.12 },
        { freq: 783.99, duration: 0.45, chord: [261.63, 329.63, 392.0], bass: 130.81 },
      ],
      { includeChords: true, includeBass: true, isFlop: false, masterGain: 0.78 },
    );
  }

  // 'scratch': downward vinyl slide
  const dur = 0.55;
  const totalSamples = Math.ceil(dur * SAMPLE_RATE);
  const buf = new Float32Array(totalSamples);
  let phase = 0;
  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const progress = i / totalSamples;
    const freq = 460 * Math.pow(0.14, progress);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.exp(-t * 2.5);
    buf[i] =
      (0.6 * Math.sin(phase) + 0.4 * Math.sin(phase * 2.1) + 0.25 * Math.sin(phase * 3.3)) *
      0.55 *
      env;
  }
  return encodePcmToWav(buf, SAMPLE_RATE);
}

export function renderSilentWavBytes(): Uint8Array {
  const buf = new Float32Array(Math.ceil(0.02 * SAMPLE_RATE));
  return encodePcmToWav(buf, SAMPLE_RATE);
}
