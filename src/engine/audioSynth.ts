import { MusicStats, SongDefinition } from '../types/game';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted = false;
  private customAudioUrls: Map<string, string> = new Map();
  private activeCustomEl: HTMLAudioElement | null = null;
  private scheduledTimers: number[] = [];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (muted) {
      this.stopPerformance();
    }
  }

  public bindCustomAudio(songId: string, file: File): string {
    const prev = this.customAudioUrls.get(songId);
    if (prev) {
      URL.revokeObjectURL(prev);
    }
    const url = URL.createObjectURL(file);
    this.customAudioUrls.set(songId, url);
    return url;
  }

  public clearCustomAudio(songId: string): void {
    const prev = this.customAudioUrls.get(songId);
    if (prev) {
      URL.revokeObjectURL(prev);
      this.customAudioUrls.delete(songId);
    }
  }

  public hasCustomAudio(songId: string): boolean {
    return this.customAudioUrls.has(songId);
  }

  public getCustomAudioList(): string[] {
    return Array.from(this.customAudioUrls.keys());
  }

  public stopPerformance(): void {
    this.scheduledTimers.forEach((id) => window.clearTimeout(id));
    this.scheduledTimers = [];
    if (this.activeCustomEl) {
      this.activeCustomEl.pause();
      this.activeCustomEl.currentTime = 0;
      this.activeCustomEl = null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.12,
    delay = 0,
    detuneCents = 0,
  ): void {
    if (this.isMuted || freq <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (detuneCents !== 0) {
      osc.detune.setValueAtTime(detuneCents, now);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.08, duration));

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playClick(): void {
    this.playTone(620, 0.05, 'sine', 0.04);
  }

  public playTrainDing(): void {
    this.playTone(523.25, 0.14, 'triangle', 0.09, 0);
    this.playTone(659.25, 0.18, 'triangle', 0.09, 0.07);
    this.playTone(783.99, 0.25, 'triangle', 0.1, 0.14);
  }

  public playTick(): void {
    this.playTone(880, 0.06, 'square', 0.035);
  }

  public playSuccessChord(): void {
    [261.63, 329.63, 392.0, 523.25].forEach((f, idx) => {
      this.playTone(f, 0.65, 'triangle', 0.08, idx * 0.06);
    });
  }

  public playVinylScratch(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.55);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  /**
   * Plays either user-bound local MP3 or dynamic WebAudio layered synth
   * responsive to player's piano & arrangement stats.
   */
  public playSongPerformance(
    song: SongDefinition,
    stats: MusicStats,
    isFlop: boolean,
  ): void {
    this.stopPerformance();
    if (this.isMuted) return;

    const customUrl = this.customAudioUrls.get(song.id);
    if (customUrl) {
      const audio = new Audio(customUrl);
      audio.volume = 0.72;
      audio.play().catch(() => {});
      this.activeCustomEl = audio;
      return;
    }

    const hasChordLayer = stats.piano >= 25 || stats.arrangement >= 25;
    const hasBassLayer = stats.arrangement >= 48;

    let offsetMs = 0;
    song.melodyNotes.forEach((note, index) => {
      const timerId = window.setTimeout(() => {
        if (this.isMuted) return;
        const crackDetune =
          isFlop && index >= Math.floor(song.melodyNotes.length / 2)
            ? index % 2 === 0
              ? 110
              : -135
            : 0;

        this.playTone(
          note.freq,
          note.duration,
          isFlop ? 'sawtooth' : 'triangle',
          isFlop ? 0.09 : 0.13,
          0,
          crackDetune,
        );

        if (hasChordLayer && note.chord && !isFlop) {
          note.chord.forEach((cFreq) => {
            this.playTone(cFreq, note.duration * 1.4, 'sine', 0.045, 0);
          });
        }

        if (hasBassLayer && note.bass && !isFlop) {
          this.playTone(note.bass, note.duration * 1.25, 'triangle', 0.08, 0);
        }
      }, offsetMs);
      this.scheduledTimers.push(timerId);
      offsetMs += note.duration * 1000;
    });
  }
}

export const audioEngine = new AudioEngine();
