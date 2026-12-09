import { GamePhase, MusicStats, SongDefinition } from '../types/game';
import {
  BGM_ENDING,
  BGM_SCHEDULE,
  BGM_STORY,
  renderMelodyToWavBytes,
  renderSfxToWavBytes,
  renderSilentWavBytes,
  SfxKind,
} from './wavRenderer';

class AudioEngine {
  private isMuted = false;
  private unlocked = false;
  private customAudioUrls: Map<string, string> = new Map();
  private wavUrlCache: Map<string, string> = new Map();
  private bgmEl: HTMLAudioElement | null = null;
  private sfxEls: HTMLAudioElement[] = [];
  private sfxCursor = 0;
  private currentBgmUrl: string | null = null;
  private activeMode: 'phase' | 'performance' = 'phase';
  private activePerformanceKey: string | null = null;
  private listeners: Set<() => void> = new Set();

  constructor() {
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      this.setupDomAudio();
      this.registerGlobalUnlockers();
    }
  }

  private setIosPlaybackSession(): void {
    try {
      const nav = navigator as unknown as {
        audioSession?: { type: string };
      };
      if (nav.audioSession && nav.audioSession.type !== 'playback') {
        nav.audioSession.type = 'playback';
      }
    } catch {
      // ignore on unsupported browsers
    }
  }

  private createHiddenAudio(loop = false): HTMLAudioElement {
    const el = document.createElement('audio');
    el.style.display = 'none';
    el.preload = 'auto';
    el.loop = loop;
    el.playsInline = true;
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', 'true');
    if (document.body) {
      document.body.appendChild(el);
    } else {
      document.addEventListener(
        'DOMContentLoaded',
        () => {
          document.body?.appendChild(el);
        },
        { once: true },
      );
    }
    return el;
  }

  private setupDomAudio(): void {
    this.setIosPlaybackSession();
    this.bgmEl = this.createHiddenAudio(true);
    this.bgmEl.volume = 0.55;

    for (let i = 0; i < 3; i++) {
      const sfx = this.createHiddenAudio(false);
      sfx.volume = 0.78;
      this.sfxEls.push(sfx);
    }
  }

  private registerGlobalUnlockers(): void {
    const onFirstGesture = () => {
      this.unlockFromGesture();
    };

    window.addEventListener('touchend', onFirstGesture, {
      capture: true,
      passive: true,
    });
    window.addEventListener('click', onFirstGesture, { capture: true });
    window.addEventListener('keydown', onFirstGesture, { capture: true });

    document.addEventListener('WeixinJSBridgeReady', () => {
      this.unlockFromGesture();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.unlocked && !this.isMuted) {
        if (this.bgmEl && this.currentBgmUrl && this.bgmEl.paused && this.bgmEl.loop) {
          this.bgmEl.play().catch(() => {});
        }
      }
    });
  }

  private notifyListeners(): void {
    this.listeners.forEach((cb) => cb());
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public isUnlocked(): boolean {
    return this.unlocked;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  private getOrCreateWavUrl(key: string, builder: () => Uint8Array): string {
    const cached = this.wavUrlCache.get(key);
    if (cached) return cached;
    const bytes = builder();
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    this.wavUrlCache.set(key, url);
    return url;
  }

  public unlockFromGesture(): void {
    if (typeof window === 'undefined') return;
    this.setIosPlaybackSession();

    const wasUnlocked = this.unlocked;
    if (!wasUnlocked) {
      this.unlocked = true;
      const silentUrl = this.getOrCreateWavUrl('__silent__', renderSilentWavBytes);
      this.sfxEls.forEach((el) => {
        if (!el.src) {
          el.src = silentUrl;
          el.play()
            .then(() => {
              el.pause();
              el.currentTime = 0;
            })
            .catch(() => {});
        }
      });
      this.notifyListeners();
    }

    if (!this.isMuted && this.bgmEl && this.currentBgmUrl && this.bgmEl.paused) {
      if (this.bgmEl.src !== this.currentBgmUrl) {
        this.bgmEl.src = this.currentBgmUrl;
      }
      this.bgmEl.play().catch(() => {});
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (muted) {
      this.bgmEl?.pause();
      this.sfxEls.forEach((el) => {
        el.pause();
        el.currentTime = 0;
      });
    } else {
      this.unlockFromGesture();
      if (this.bgmEl && this.currentBgmUrl) {
        this.bgmEl.play().catch(() => {});
      }
    }
    this.notifyListeners();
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

  public setPhaseBgm(phase: GamePhase): void {
    if (phase === 'LIVE_STAGE') return;
    this.activeMode = 'phase';
    this.activePerformanceKey = null;

    let bgmKey = 'bgm_story';
    let notes = BGM_STORY;
    let masterGain = 0.38;
    let includeBass = false;

    if (phase === 'SCHEDULE' || phase === 'SONG_SELECT') {
      bgmKey = 'bgm_schedule';
      notes = BGM_SCHEDULE;
      masterGain = 0.36;
      includeBass = true;
    } else if (phase === 'ENDING') {
      bgmKey = 'bgm_ending';
      notes = BGM_ENDING;
      masterGain = 0.38;
      includeBass = true;
    }

    const url = this.getOrCreateWavUrl(bgmKey, () =>
      renderMelodyToWavBytes(notes, {
        includeChords: true,
        includeBass,
        isFlop: false,
        masterGain,
      }),
    );

    if (this.currentBgmUrl === url && this.bgmEl && !this.bgmEl.paused) {
      return;
    }

    this.currentBgmUrl = url;
    if (!this.bgmEl) return;
    this.bgmEl.loop = true;
    this.bgmEl.volume = 0.52;
    if (this.bgmEl.src !== url) {
      this.bgmEl.src = url;
    }
    if (this.unlocked && !this.isMuted) {
      this.bgmEl.play().catch(() => {});
    }
  }

  public stopPerformance(): void {
    if (this.activeMode === 'performance' && this.bgmEl) {
      this.bgmEl.pause();
      this.bgmEl.currentTime = 0;
    }
    this.activePerformanceKey = null;
    this.activeMode = 'phase';
  }

  public isPlayingSongKey(songId: string, stats: MusicStats, isFlop: boolean): boolean {
    const hasChord = stats.piano >= 25 || stats.arrangement >= 25;
    const hasBass = stats.arrangement >= 48;
    const key = `${songId}_${hasChord ? 1 : 0}_${hasBass ? 1 : 0}_${isFlop ? 1 : 0}`;
    return (
      this.activeMode === 'performance' &&
      this.activePerformanceKey === key &&
      Boolean(this.bgmEl && !this.bgmEl.paused)
    );
  }

  public playSongPerformance(
    song: SongDefinition,
    stats: MusicStats,
    isFlop: boolean,
  ): void {
    this.unlockFromGesture();
    if (!this.bgmEl) return;

    const customUrl = this.customAudioUrls.get(song.id);
    const hasChord = stats.piano >= 25 || stats.arrangement >= 25;
    const hasBass = stats.arrangement >= 48;
    const cacheKey = `song_${song.id}_${hasChord ? 1 : 0}_${hasBass ? 1 : 0}_${isFlop ? 1 : 0}`;
    const perfKey = `${song.id}_${hasChord ? 1 : 0}_${hasBass ? 1 : 0}_${isFlop ? 1 : 0}`;

    const url =
      customUrl ||
      this.getOrCreateWavUrl(cacheKey, () =>
        renderMelodyToWavBytes(song.melodyNotes, {
          includeChords: hasChord,
          includeBass: hasBass,
          isFlop,
          masterGain: 0.72,
        }),
      );

    this.activeMode = 'performance';
    this.activePerformanceKey = perfKey;
    this.currentBgmUrl = url;

    this.bgmEl.pause();
    this.bgmEl.loop = !isFlop;
    this.bgmEl.volume = 0.88;
    this.bgmEl.src = url;
    this.bgmEl.currentTime = 0;

    if (!this.isMuted) {
      this.bgmEl.play().catch(() => {});
    }
  }

  private playSfx(kind: SfxKind, volume = 0.72): void {
    if (this.isMuted || this.sfxEls.length === 0) return;
    this.unlockFromGesture();

    const url = this.getOrCreateWavUrl(`sfx_${kind}`, () =>
      renderSfxToWavBytes(kind),
    );
    const el = this.sfxEls[this.sfxCursor % this.sfxEls.length];
    this.sfxCursor++;

    el.pause();
    el.src = url;
    el.volume = volume;
    el.currentTime = 0;
    el.play().catch(() => {});
  }

  public playClick(): void {
    this.playSfx('click', 0.65);
  }

  public playTrainDing(): void {
    this.playSfx('ding', 0.75);
  }

  public playTick(): void {
    this.playSfx('tick', 0.6);
  }

  public playSuccessChord(): void {
    this.playSfx('success', 0.82);
  }

  public playVinylScratch(): void {
    this.playSfx('scratch', 0.8);
  }
}

export const audioEngine = new AudioEngine();
