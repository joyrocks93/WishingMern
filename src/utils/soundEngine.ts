/**
 * Lightweight Web Audio synthesizer + optional MP3 player.
 * Works out-of-the-box with gentle music-box chimes and celebratory chords,
 * and seamlessly plays /audio/our-song.mp3 if the user drops an MP3 in public/audio/.
 */

type Listener = (state: { muted: boolean; isPlaying: boolean; hasCustomTrack: boolean }) => void;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private muted = false;
  private isPlaying = false;
  private hasCustomTrack = false;
  private customTrackChecked = false;
  private ambientTimer: number | null = null;
  private listeners = new Set<Listener>();

  // Pentatonic scale frequencies (C major / A minor warm celesta range)
  private scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    fn(this.getState());
    return () => {
      this.listeners.delete(fn);
    };
  }

  getState() {
    return {
      muted: this.muted,
      isPlaying: this.isPlaying,
      hasCustomTrack: this.hasCustomTrack,
    };
  }

  private emit() {
    const state = this.getState();
    this.listeners.forEach((fn) => fn(state));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  async initTrack(src: string) {
    if (this.customTrackChecked) return;
    this.customTrackChecked = true;
    try {
      const res = await fetch(src, { method: 'HEAD' });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('audio')) {
        this.hasCustomTrack = true;
        this.audioEl = new Audio(src);
        this.audioEl.loop = true;
        this.audioEl.volume = 0.45;
        this.emit();
      }
    } catch {
      this.hasCustomTrack = false;
    }
  }

  startMusic(src?: string) {
    this.ensureContext();
    if (src && !this.customTrackChecked) {
      void this.initTrack(src).then(() => {
        if (this.hasCustomTrack && this.audioEl && !this.muted) {
          void this.audioEl.play().catch(() => {});
        }
      });
    }

    if (this.isPlaying) return;
    this.isPlaying = true;
    this.muted = false;

    if (this.hasCustomTrack && this.audioEl) {
      void this.audioEl.play().catch(() => {});
    } else {
      this.startAmbientLoop();
    }
    this.emit();
  }

  private startAmbientLoop() {
    if (this.ambientTimer !== null) return;
    // Gentle generative music-box arpeggio every 2.4s when no MP3 is loaded
    const notes = [523.25, 659.25, 783.99, 987.77, 880.0, 659.25];
    let step = 0;
    this.ambientTimer = window.setInterval(() => {
      if (this.muted || !this.isPlaying || this.hasCustomTrack) return;
      this.playTone(notes[step % notes.length], 1.4, 0.025, 'sine');
      step += 1;
    }, 2200);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.audioEl && this.hasCustomTrack) {
      if (this.muted) {
        this.audioEl.pause();
      } else {
        this.isPlaying = true;
        void this.audioEl.play().catch(() => {});
      }
    } else if (!this.muted && !this.isPlaying) {
      this.startMusic();
    }
    this.emit();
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
