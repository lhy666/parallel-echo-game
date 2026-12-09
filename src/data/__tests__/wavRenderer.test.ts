import { describe, expect, it } from 'vitest';
import { SONGS } from '../songs';
import {
  BGM_ENDING,
  BGM_SCHEDULE,
  BGM_STORY,
  renderMelodyToWavBytes,
  renderSfxToWavBytes,
} from '../../engine/wavRenderer';

function readHeaderAndPeak(wav: Uint8Array) {
  const ascii = (start: number, len: number) =>
    String.fromCharCode(...wav.slice(start, start + len));
  const view = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
  let peak = 0;
  for (let offset = 44; offset + 1 < wav.byteLength; offset += 2) {
    const sample = Math.abs(view.getInt16(offset, true));
    if (sample > peak) peak = sample;
  }
  return {
    riff: ascii(0, 4),
    wave: ascii(8, 4),
    fmt: ascii(12, 4),
    data: ascii(36, 4),
    channels: view.getUint16(22, true),
    sampleRate: view.getUint32(24, true),
    bitsPerSample: view.getUint16(34, true),
    dataLength: view.getUint32(40, true),
    peak,
  };
}

describe('Mobile PCM WAV Synthesizer', () => {
  it('renders valid 16-bit mono WAV files with strong mobile-audible amplitude', () => {
    const song = SONGS.m1_xiaochou;
    const bare = renderMelodyToWavBytes(song.melodyNotes, {
      includeChords: false,
      includeBass: false,
      isFlop: false,
    });
    const full = renderMelodyToWavBytes(song.melodyNotes, {
      includeChords: true,
      includeBass: true,
      isFlop: false,
    });

    const metaBare = readHeaderAndPeak(bare);
    const metaFull = readHeaderAndPeak(full);

    expect(metaBare.riff).toBe('RIFF');
    expect(metaBare.wave).toBe('WAVE');
    expect(metaBare.fmt).toBe('fmt ');
    expect(metaBare.data).toBe('data');
    expect(metaBare.channels).toBe(1);
    expect(metaBare.sampleRate).toBe(24000);
    expect(metaBare.bitsPerSample).toBe(16);
    expect(metaBare.dataLength).toBe(bare.byteLength - 44);
    expect(metaBare.peak).toBeGreaterThan(8000);
    expect(metaFull.peak).toBeGreaterThan(8000);
    // Adding chords and bass changes the PCM waveform
    expect(Buffer.from(bare).equals(Buffer.from(full))).toBe(false);
  });

  it('renders valid WAVs for all phase BGMs and all 5 SFX types', () => {
    for (const notes of [BGM_STORY, BGM_SCHEDULE, BGM_ENDING]) {
      const wav = renderMelodyToWavBytes(notes, {
        includeChords: true,
        includeBass: true,
        isFlop: false,
        masterGain: 0.38,
      });
      const info = readHeaderAndPeak(wav);
      expect(info.riff).toBe('RIFF');
      expect(info.peak).toBeGreaterThan(5000);
    }

    for (const kind of ['click', 'ding', 'tick', 'success', 'scratch'] as const) {
      const sfx = renderSfxToWavBytes(kind);
      const info = readHeaderAndPeak(sfx);
      expect(info.riff).toBe('RIFF');
      expect(info.wave).toBe('WAVE');
      expect(info.peak).toBeGreaterThan(6000);
    }
  });
});
