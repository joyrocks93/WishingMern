import type { AudioTrack, FallbackMood } from '../data/birthdayConfig';

/**
 * Multi-track Web Audio engine with in-memory MP3 decoding (AudioBufferSourceNode + GainNode).
 * Playing decoded buffers via Web Audio API prevents browser/IDM download hijacking
 * and enables sample-accurate fade-ins, fade-outs, and iOS-compatible volume ramps.
 */

export interface SoundState {
  muted: boolean;
  isPlaying: boolean;
  hasCustomTrack: boolean;
  tracks: AudioTrack[];
  currentIndex: number;
  currentTrack: AudioTrack | null;
  autoSync: boolean;
}

type Listener = (state: SoundState) => void;

interface MelodyStep {
  freq: number;
  harmonyFreq?: number;
  stepMs: number;
  durationSec?: number;
}

interface ActivePlayback {
  track: AudioTrack;
  source: AudioBufferSourceNode;
  gainNode: GainNode;
  startedCtxTime: number;
  startOffset: number;
  duration: number;
  stoppedManually: boolean;
}

const SUNSHINE_MELODY: MelodyStep[] = [
  { freq: 392.0, stepMs: 360, durationSec: 0.6 },
  { freq: 523.25, stepMs: 360, durationSec: 0.6 },
  { freq: 587.33, stepMs: 360, durationSec: 0.6 },
  { freq: 659.25, stepMs: 740, durationSec: 1.0 },
  { freq: 659.25, stepMs: 420, durationSec: 0.7 },
  { freq: 659.25, stepMs: 360, durationSec: 0.6 },
  { freq: 587.33, stepMs: 360, durationSec: 0.6 },
  { freq: 659.25, stepMs: 360, durationSec: 0.6 },
  { freq: 523.25, stepMs: 420, durationSec: 0.7 },
  { freq: 523.25, stepMs: 980, durationSec: 1.3 },
  { freq: 523.25, stepMs: 360, durationSec: 0.6 },
  { freq: 587.33, stepMs: 360, durationSec: 0.6 },
  { freq: 659.25, stepMs: 360, durationSec: 0.6 },
  { freq: 698.46, stepMs: 740, durationSec: 1.0 },
  { freq: 880.0, stepMs: 520, durationSec: 0.8 },
  { freq: 880.0, stepMs: 360, durationSec: 0.6 },
  { freq: 783.99, stepMs: 360, durationSec: 0.6 },
  { freq: 698.46, stepMs: 360, durationSec: 0.6 },
  { freq: 659.25, stepMs: 1100, durationSec: 1.4 },
  { freq: 523.25, stepMs: 360, durationSec: 0.6 },
  { freq: 587.33, stepMs: 360, durationSec: 0.6 },
  { freq: 659.25, stepMs: 360, durationSec: 0.6 },
  { freq: 698.46, stepMs: 740, durationSec: 1.0 },
  { freq: 880.0, stepMs: 520, durationSec: 0.8 },
  { freq: 880.0, stepMs: 360, durationSec: 0.6 },
  { freq: 783.99, stepMs: 360, durationSec: 0.6 },
  { freq: 698.46, stepMs: 360, durationSec: 0.6 },
  { freq: 659.25, stepMs: 520, durationSec: 0.8 },
  { freq: 523.25, stepMs: 920, durationSec: 1.2 },
  { freq: 392.0, stepMs: 360, durationSec: 0.6 },
  { freq: 523.25, stepMs: 360, durationSec: 0.6 },
  { freq: 587.33, stepMs: 360, durationSec: 0.6 },
  { freq: 659.25, stepMs: 520, durationSec: 0.8 },
  { freq: 698.46, stepMs: 480, durationSec: 0.8 },
  { freq: 587.33, stepMs: 420, durationSec: 0.7 },
  { freq: 587.33, stepMs: 360, durationSec: 0.6 },
  { freq: 523.25, stepMs: 1900, durationSec: 1.8 },
];

const THOUSAND_YEARS_MELODY: MelodyStep[] = [
  { freq: 466.16, harmonyFreq: 233.08, stepMs: 420, durationSec: 0.8 },
  { freq: 523.25, stepMs: 420, durationSec: 0.8 },
  { freq: 587.33, stepMs: 780, durationSec: 1.1 },
  { freq: 587.33, harmonyFreq: 196.0, stepMs: 380, durationSec: 0.7 },
  { freq: 523.25, stepMs: 380, durationSec: 0.7 },
  { freq: 466.16, stepMs: 720, durationSec: 1.0 },
  { freq: 392.0, harmonyFreq: 155.56, stepMs: 400, durationSec: 0.8 },
  { freq: 466.16, stepMs: 400, durationSec: 0.8 },
  { freq: 523.25, stepMs: 420, durationSec: 0.8 },
  { freq: 466.16, harmonyFreq: 174.61, stepMs: 960, durationSec: 1.3 },
  { freq: 349.23, stepMs: 360, durationSec: 0.6 },
  { freq: 392.0, stepMs: 360, durationSec: 0.6 },
  { freq: 466.16, harmonyFreq: 233.08, stepMs: 460, durationSec: 0.8 },
  { freq: 523.25, stepMs: 380, durationSec: 0.7 },
  { freq: 587.33, stepMs: 460, durationSec: 0.9 },
  { freq: 466.16, harmonyFreq: 196.0, stepMs: 820, durationSec: 1.1 },
  { freq: 587.33, harmonyFreq: 155.56, stepMs: 380, durationSec: 0.7 },
  { freq: 622.25, stepMs: 380, durationSec: 0.7 },
  { freq: 698.46, stepMs: 520, durationSec: 0.9 },
  { freq: 587.33, stepMs: 520, durationSec: 0.9 },
  { freq: 392.0, harmonyFreq: 174.61, stepMs: 360, durationSec: 0.7 },
  { freq: 466.16, stepMs: 360, durationSec: 0.7 },
  { freq: 523.25, stepMs: 400, durationSec: 0.8 },
  { freq: 587.33, stepMs: 460, durationSec: 0.9 },
  { freq: 466.16, harmonyFreq: 233.08, stepMs: 960, durationSec: 1.3 },
  { freq: 349.23, stepMs: 360, durationSec: 0.6 },
  { freq: 392.0, stepMs: 360, durationSec: 0.6 },
  { freq: 466.16, harmonyFreq: 155.56, stepMs: 420, durationSec: 0.8 },
  { freq: 523.25, stepMs: 380, durationSec: 0.7 },
  { freq: 587.33, harmonyFreq: 174.61, stepMs: 480, durationSec: 0.9 },
  { freq: 523.25, stepMs: 420, durationSec: 0.8 },
  { freq: 466.16, harmonyFreq: 233.08, stepMs: 2000, durationSec: 1.9 },
];

const MOOD_PATTERNS: Record<FallbackMood, MelodyStep[]> = {
  sunshine: SUNSHINE_MELODY,
  thousandYears: THOUSAND_YEARS_MELODY,
  serenade: [523.25, 659.25, 783.99, 987.77, 880.0, 659.25].map((freq) => ({
    freq,
    stepMs: 2100,
    durationSec: 1.5,
  })),
  twinkle: [587.33, 698.46, 880.0, 1046.5, 880.0, 698.46].map((freq) => ({
    freq,
    stepMs: 1850,
    durationSec: 1.4,
  })),
  waltz: [440.0, 523.25, 659.25, 783.99, 659.25, 587.33].map((freq) => ({
    freq,
    stepMs: 2350,
    durationSec: 1.6,
  })),
  lantern: [493.88, 659.25, 783.99, 987.77, 1174.66, 987.77].map((freq) => ({
    freq,
    stepMs: 2000,
    durationSec: 1.5,
  })),
};

const TARGET_VOLUME = 0.5;
const SCROLL_FADE_OUT_MS = 550;
const SCROLL_GAP_MS = 80;
const SCROLL_FADE_IN_MS = 550;
const END_FADE_SEC = 1.4;
const END_GAP_MS = 700;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private activePlayback: ActivePlayback | null = null;
  private bufferCache = new Map<string, AudioBuffer | null>();
  private rawAudioCache = new Map<string, ArrayBuffer>();
  private loadingPromises = new Map<string, Promise<AudioBuffer | null>>();
  private trackOffsets = new Map<string, number>();
  private tracks: AudioTrack[] = [];
  private currentIndex = 0;
  private muted = false;
  private isPlaying = false;
  private autoSync = true;
  private ambientTimer: number | null = null;
  private ambientStep = 0;
  private gapTimer: number | null = null;
  private listeners = new Set<Listener>();
  private switchNonce = 0;
  private lastChapterId: string | null = null;

  private scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    fn(this.getState());
    return () => {
      this.listeners.delete(fn);
    };
  }

  getState(): SoundState {
    const currentTrack = this.tracks[this.currentIndex] ?? null;
    const hasCustomTrack = currentTrack?.src
      ? this.bufferCache.get(currentTrack.src) instanceof AudioBuffer
      : false;
    return {
      muted: this.muted,
      isPlaying: this.isPlaying,
      hasCustomTrack,
      tracks: this.tracks,
      currentIndex: this.currentIndex,
      currentTrack,
      autoSync: this.autoSync,
    };
  }

  private emit() {
    const state = this.getState();
    this.listeners.forEach((fn) => fn(state));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /** Pre-seed raw MP3 bytes downloaded during initial preloading to avoid any second fetch */
  seedRawAudio(src: string, raw: ArrayBuffer | null) {
    if (!raw) {
      if (!this.bufferCache.has(src)) {
        this.bufferCache.set(src, null);
      }
      return;
    }
    this.rawAudioCache.set(src, raw);
  }

  private async loadTrackBuffer(src?: string): Promise<AudioBuffer | null> {
    if (!src) return null;
    if (this.bufferCache.has(src)) {
      return this.bufferCache.get(src) ?? null;
    }
    const existing = this.loadingPromises.get(src);
    if (existing) return existing;

    const promise = (async () => {
      try {
        const preloadedRaw = this.rawAudioCache.get(src);
        let arrayBuf: ArrayBuffer;

        if (preloadedRaw) {
          arrayBuf = preloadedRaw.slice(0);
        } else {
          const res = await fetch(src, { cache: 'force-cache' });
          const contentType = (res.headers.get('content-type') || '').toLowerCase();
          if (!res.ok || contentType.includes('text/html')) {
            this.bufferCache.set(src, null);
            return null;
          }
          if (contentType.includes('json') || src.endsWith('.json')) {
            const parsed = (await res.json()) as { b64: string };
            const binary = window.atob(parsed.b64);
            const out = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i++) {
              out[i] = binary.charCodeAt(i);
            }
            arrayBuf = out.buffer;
          } else {
            arrayBuf = await res.arrayBuffer();
          }
        }

        const ctx = this.ensureContext();
        if (!ctx) {
          this.bufferCache.set(src, null);
          return null;
        }
        const decoded = await ctx.decodeAudioData(arrayBuf);
        this.bufferCache.set(src, decoded);
        this.rawAudioCache.delete(src);
        return decoded;
      } catch {
        this.bufferCache.set(src, null);
        return null;
      } finally {
        this.loadingPromises.delete(src);
      }
    })();

    this.loadingPromises.set(src, promise);
    return promise;
  }

  private clearGapTimer() {
    if (this.gapTimer !== null) {
      window.clearTimeout(this.gapTimer);
      this.gapTimer = null;
    }
  }

  private fadeOutActivePlayback(durationMs = SCROLL_FADE_OUT_MS) {
    const playback = this.activePlayback;
    if (!playback) return;
    this.activePlayback = null;
    playback.stoppedManually = true;

    const ctx = this.ctx;
    if (!ctx) {
      try {
        playback.source.stop();
      } catch {
        // ignore if already stopped
      }
      return;
    }

    const trackKey = playback.track.src ?? playback.track.id;
    const now = ctx.currentTime;
    const elapsed = Math.max(0, now - playback.startedCtxTime);
    const currentPos = playback.startOffset + elapsed;
    if (currentPos < playback.duration - END_FADE_SEC) {
      this.trackOffsets.set(trackKey, currentPos);
    } else {
      this.trackOffsets.set(trackKey, 0);
    }

    const gain = playback.gainNode.gain;
    const fadeSec = Math.max(0.05, durationMs / 1000);
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(Math.max(0.0001, gain.value), now);
    gain.linearRampToValueAtTime(0.0001, now + fadeSec);

    try {
      playback.source.stop(now + fadeSec + 0.03);
    } catch {
      // ignore if already stopped
    }
  }

  private startBufferPlayback(track: AudioTrack, buffer: AudioBuffer) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const trackKey = track.src ?? track.id;
    let offset = this.trackOffsets.get(trackKey) ?? 0;
    if (offset >= buffer.duration - END_FADE_SEC) {
      offset = 0;
      this.trackOffsets.set(trackKey, 0);
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const gainNode = ctx.createGain();
    source.connect(gainNode);
    gainNode.connect(ctx.destination);

    const now = ctx.currentTime;
    const fadeInSec = SCROLL_FADE_IN_MS / 1000;
    const remaining = Math.max(0.1, buffer.duration - offset);

    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.linearRampToValueAtTime(TARGET_VOLUME, now + Math.min(fadeInSec, remaining * 0.5));

    if (remaining > END_FADE_SEC + fadeInSec) {
      const fadeOutStart = now + (remaining - END_FADE_SEC);
      gainNode.gain.setValueAtTime(TARGET_VOLUME, fadeOutStart);
      gainNode.gain.linearRampToValueAtTime(0.0001, now + remaining);
    }

    const playback: ActivePlayback = {
      track,
      source,
      gainNode,
      startedCtxTime: now,
      startOffset: offset,
      duration: buffer.duration,
      stoppedManually: false,
    };

    source.onended = () => {
      if (playback.stoppedManually || this.activePlayback !== playback) return;
      this.activePlayback = null;
      this.trackOffsets.set(trackKey, 0);
      this.clearGapTimer();

      this.gapTimer = window.setTimeout(() => {
        this.gapTimer = null;
        if (this.muted || !this.isPlaying) return;
        const current = this.tracks[this.currentIndex];
        if (!current || current.id !== track.id) return;

        if (this.autoSync && track.chapters.includes('finale')) {
          this.startBufferPlayback(track, buffer);
        } else {
          void this.nextTrack(true);
        }
      }, END_GAP_MS);
    };

    this.activePlayback = playback;
    source.start(0, offset);
  }

  private stopAmbientLoop() {
    if (this.ambientTimer !== null) {
      window.clearTimeout(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  private startAmbientLoop(mood: FallbackMood) {
    this.stopAmbientLoop();
    const pattern = MOOD_PATTERNS[mood];
    this.ambientStep = 0;

    const scheduleNext = () => {
      const current = this.tracks[this.currentIndex];
      const hasCustom = current?.src
        ? this.bufferCache.get(current.src) instanceof AudioBuffer
        : false;
      if (this.muted || !this.isPlaying || hasCustom) return;

      const step = pattern[this.ambientStep % pattern.length];
      this.playTone(step.freq, step.durationSec ?? 1.4, 0.042, 'sine');
      if (step.harmonyFreq) {
        this.playTone(step.harmonyFreq, (step.durationSec ?? 1.4) * 1.15, 0.024, 'sine');
      }
      if (mood === 'sunshine' || mood === 'thousandYears') {
        this.playTone(step.freq * 2, (step.durationSec ?? 1.2) * 0.65, 0.014, 'triangle');
      }
      this.ambientStep += 1;
      this.ambientTimer = window.setTimeout(scheduleNext, step.stepMs);
    };

    scheduleNext();
  }

  async startPlaylist(tracks: AudioTrack[], autoSync = true) {
    this.ensureContext();
    this.tracks = tracks;
    this.autoSync = autoSync;
    this.isPlaying = true;
    this.muted = false;

    // Pre-fetch and decode tracks in memory so scrolling transitions are instant
    void Promise.all(tracks.map((t) => this.loadTrackBuffer(t.src)));

    await this.playIndex(this.currentIndex);
  }

  private async playIndex(index: number) {
    if (this.tracks.length === 0) return;
    const safeIdx = ((index % this.tracks.length) + this.tracks.length) % this.tracks.length;
    this.currentIndex = safeIdx;
    const track = this.tracks[safeIdx];
    const nonce = ++this.switchNonce;

    this.clearGapTimer();
    this.stopAmbientLoop();

    const hadPlayingPlayback = Boolean(this.activePlayback);
    if (this.activePlayback && this.activePlayback.track.id !== track.id) {
      this.fadeOutActivePlayback(SCROLL_FADE_OUT_MS);
    }
    this.emit();

    const buffer = await this.loadTrackBuffer(track.src);
    if (nonce !== this.switchNonce) return;

    const beginNext = () => {
      if (nonce !== this.switchNonce || this.muted || !this.isPlaying) return;
      if (buffer) {
        this.stopAmbientLoop();
        if (this.activePlayback?.track.id !== track.id) {
          this.startBufferPlayback(track, buffer);
        }
      } else if (track.fallbackMood) {
        this.startAmbientLoop(track.fallbackMood);
      }
      this.emit();
    };

    if (hadPlayingPlayback) {
      this.gapTimer = window.setTimeout(() => {
        this.gapTimer = null;
        beginNext();
      }, SCROLL_GAP_MS);
    } else {
      beginNext();
    }
  }

  async selectTrack(indexOrId: number | string, fromChapterSync = false) {
    if (this.tracks.length === 0) return;
    const idx =
      typeof indexOrId === 'number'
        ? indexOrId
        : this.tracks.findIndex((t) => t.id === indexOrId);
    if (idx < 0) return;

    if (!fromChapterSync) {
      this.autoSync = false;
      this.playChime(idx + 1);
    }

    this.isPlaying = true;
    this.muted = false;
    await this.playIndex(idx);
  }

  async nextTrack(fromAutoAdvance = false) {
    if (this.tracks.length === 0) return;
    if (!fromAutoAdvance) {
      this.autoSync = false;
      this.playChime(4);
    }
    this.isPlaying = true;
    this.muted = false;
    await this.playIndex(this.currentIndex + 1);
  }

  async prevTrack() {
    if (this.tracks.length === 0) return;
    this.autoSync = false;
    this.playChime(2);
    this.isPlaying = true;
    this.muted = false;
    await this.playIndex(this.currentIndex - 1);
  }

  setChapter(chapterId: string) {
    this.lastChapterId = chapterId;
    if (!this.autoSync || !this.isPlaying || this.muted) return;
    const targetIdx = this.tracks.findIndex((t) => t.chapters.includes(chapterId));
    if (targetIdx !== -1 && targetIdx !== this.currentIndex) {
      void this.playIndex(targetIdx);
    }
  }

  toggleAutoSync() {
    this.autoSync = !this.autoSync;
    this.playChime(this.autoSync ? 5 : 1);
    if (this.autoSync && this.lastChapterId) {
      this.setChapter(this.lastChapterId);
    }
    this.emit();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.clearGapTimer();
      this.fadeOutActivePlayback(350);
      this.stopAmbientLoop();
      this.emit();
    } else {
      this.ensureContext();
      this.isPlaying = true;
      void this.playIndex(this.currentIndex);
    }
  }

  private playTone(
    freq: number,
    duration = 0.6,
    volume = 0.08,
    type: OscillatorType = 'sine',
    delay = 0
  ) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  playChime(index = 0) {
    const freq = this.scale[Math.abs(index) % this.scale.length];
    this.playTone(freq, 0.55, 0.07, 'sine');
    this.playTone(freq * 2, 0.35, 0.025, 'triangle', 0.02);
  }

  playErrorTap() {
    this.playTone(220, 0.14, 0.05, 'triangle', 0);
    this.playTone(185, 0.18, 0.05, 'triangle', 0.08);
  }

  playUnlockChord() {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((f, idx) => {
      this.playTone(f, 1.3, 0.06, 'sine', idx * 0.085);
    });
  }

  playWaxCrack() {
    this.playTone(392, 0.25, 0.06, 'triangle', 0);
    this.playTone(587.33, 0.65, 0.07, 'sine', 0.07);
    this.playTone(880, 0.9, 0.04, 'sine', 0.14);
  }

  playCelebrationFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1174.66, 1567.98];
    notes.forEach((f, idx) => {
      this.playTone(f, 1.4, 0.065, 'sine', idx * 0.07);
    });
  }
}

export const soundEngine = new SoundEngine();
