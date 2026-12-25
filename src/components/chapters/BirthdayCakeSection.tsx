import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mic, RotateCcw, Sparkles, Wind } from 'lucide-react';
import { soundEngine } from '../../utils/soundEngine';
import { useCelebration } from '../canvas/CelebrationCanvas';

const INITIAL_CANDLES = [true, true, true, true, true];
type MicStatus = 'idle' | 'requesting' | 'listening' | 'fallback';

export function BirthdayCakeSection() {
  const { launchFireworks, launchConfetti } = useCelebration();
  const [lit, setLit] = useState<boolean[]>(INITIAL_CANDLES);
  const [wished, setWished] = useState(false);
  const [micStatus, setMicStatus] = useState<MicStatus>('idle');
  const [breathLevel, setBreathLevel] = useState(0);

  const sectionRef = useRef<HTMLElement | null>(null);
  const swipeStartX = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const autoTriedRef = useRef(false);

  const litCount = lit.filter(Boolean).length;

  const stopMic = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setBreathLevel(0);
  }, []);

  const blowOutCandle = (index: number) => {
    setLit((prev) => {
      if (!prev[index]) return prev;
      const next = [...prev];
      next[index] = false;
      soundEngine.playChime(index + 1);
      return next;
    });
  };

  const blowOutAll = useCallback(() => {
    setLit([false, false, false, false, false]);
  }, []);

  const startMic = useCallback(async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setMicStatus('fallback');
      return;
    }

    stopMic();
    setMicStatus('requesting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const audioCtx = new AudioContext();
      audioCtxRef.current = audioCtx;
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicStatus('listening');

      let consecutiveHits = 0;

      const detectBlow = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        setBreathLevel(Math.min(100, Math.round((avg / 50) * 100)));

        if (avg > 45) {
          consecutiveHits += 1;
          if (consecutiveHits >= 2) {
            blowOutAll();
            return;
          }
        } else {
          consecutiveHits = 0;
        }
        rafRef.current = window.requestAnimationFrame(detectBlow);
      };

      rafRef.current = window.requestAnimationFrame(detectBlow);
    } catch {
      stopMic();
      setMicStatus('fallback');
    }
  }, [blowOutAll, stopMic]);

  // Automatically engage mic when Kolu scrolls to the cake chapter
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || wished) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && !autoTriedRef.current && !wished) {
          autoTriedRef.current = true;
          void startMic();
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [startMic, wished]);

  useEffect(() => {
    if (litCount === 0 && !wished) {
      setWished(true);
      stopMic();
      soundEngine.playCelebrationFanfare();
      launchFireworks(6);
      launchConfetti();
    }
  }, [litCount, wished, stopMic, launchFireworks, launchConfetti]);

  const relight = () => {
    setLit(INITIAL_CANDLES);
    setWished(false);
    soundEngine.playChime(0);
    void startMic();
  };

  useEffect(() => {
    return () => stopMic();
  }, [stopMic]);

  return (
    <section id="cake" ref={sectionRef} className="relative px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-lg text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-[11px] font-medium tracking-[0.25em] text-[#E8B4B8] uppercase">
            Chapter I • Make a Birthday Wish
          </span>
          <h2 className="mt-2 font-serif text-4xl font-semibold text-[#FAF5F0] sm:text-5xl">
            Blow Out Your Candles
          </h2>
          <p className="mt-2 text-sm text-[#F3D5C0]/75">
            {wished
              ? 'Your wish is officially on its way to the stars ✨'
              : micStatus === 'listening'
                ? 'Take a breath and blow into your phone’s mic to make your wish!'
                : micStatus === 'fallback'
                  ? 'Tap each flame, swipe across the cake, or use the button below.'
                  : 'Close your eyes, make a wish, and blow toward your screen…'}
          </p>
        </motion.div>

        {/* Interactive Cake Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          onPointerDown={(e) => {
            swipeStartX.current = e.clientX;
          }}
          onPointerMove={(e) => {
            if (swipeStartX.current !== null && Math.abs(e.clientX - swipeStartX.current) > 55) {
              swipeStartX.current = null;
              blowOutAll();
            }
          }}
          onPointerUp={() => {
            swipeStartX.current = null;
          }}
          style={{ touchAction: 'pan-y' }}
          className="glass-card relative mt-8 overflow-hidden rounded-3xl px-4 pt-10 pb-8 select-none"
        >
          {/* Ambient Cake Glow */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-6 left-1/2 h-44 w-64 -translate-x-1/2 rounded-full blur-3xl transition-opacity duration-700 ${
              litCount > 0 ? 'bg-[#F6D365]/25 opacity-100' : 'opacity-10'
            }`}
          />

          {/* Candles Row */}
          <div className="relative z-10 mx-auto flex max-w-[260px] items-end justify-between px-4">
            {lit.map((isLit, i) => (
              <button
                key={i}
                type="button"
                onClick={() => blowOutCandle(i)}
                aria-label={isLit ? `Blow out candle ${i + 1}` : `Candle ${i + 1} blown out`}
                className="group relative flex flex-col items-center p-1 focus:outline-none"
              >
                {/* Flame or Smoke */}
                <div className="relative h-10 w-6">
                  <AnimatePresence mode="wait">
                    {isLit ? (
                      <motion.div
                        key="flame"
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{
                          scale: [1, 1.12, 0.96, 1.08, 1],
                          rotate: [-3, 4, -2, 3, -3],
                          opacity: 1,
                        }}
                        exit={{ scale: 0.2, opacity: 0, y: -12 }}
                        transition={{
                          duration: 1.3 + i * 0.12,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className="mx-auto mt-1 h-7 w-4 rounded-full bg-gradient-to-t from-[#E87A5D] via-[#F6D365] to-[#FFF9E6] shadow-[0_0_16px_rgba(246,211,101,0.95)]"
                        style={{ borderRadius: '50% 50% 50% 50% / 65% 65% 35% 35%' }}
                      />
                    ) : (
                      <motion.div
                        key="smoke"
                        initial={{ opacity: 0.7, y: 8, scale: 0.7 }}
                        animate={{ opacity: 0, y: -22, scale: 1.4 }}
                        transition={{ duration: 1.1 }}
                        className="mx-auto mt-3 h-3 w-3 rounded-full bg-[#FAF5F0]/35 blur-[2px]"
                      />
                    )}
                  </AnimatePresence>
                </div>

                {/* Wick */}
                <div className="h-2 w-0.5 bg-[#2B1D24]" />

                {/* Candle Body */}
                <div
                  className={`w-3.5 rounded-t-sm shadow-inner ${
                    i % 2 === 0
                      ? 'h-12 bg-gradient-to-b from-[#FAF5F0] via-[#F3D5C0] to-[#E8B4B8]'
                      : 'h-14 bg-gradient-to-b from-[#F6D365] via-[#E8B4B8] to-[#C8828B]'
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Layered Rose-Gold SVG Cake */}
          <div className="relative z-10 mx-auto -mt-1 max-w-[300px]">
            <svg viewBox="0 0 300 135" className="w-full drop-shadow-[0_18px_30px_rgba(0,0,0,0.55)]">
              <defs>
                <linearGradient id="cakeTop" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#3B234A" />
                  <stop offset="100%" stopColor="#1E1436" />
                </linearGradient>
                <linearGradient id="cakeBottom" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2A1938" />
                  <stop offset="100%" stopColor="#140C24" />
                </linearGradient>
                <linearGradient id="dripGold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F3D5C0" />
                  <stop offset="50%" stopColor="#E8B4B8" />
                  <stop offset="100%" stopColor="#C98A92" />
                </linearGradient>
              </defs>

              {/* Top Tier */}
              <rect x="52" y="8" width="196" height="44" rx="14" fill="url(#cakeTop)" stroke="#E8B4B8" strokeOpacity="0.35" />
              {/* Frosting Drips Top */}
              <path
                d="M52 20 Q72 34 88 20 Q105 38 122 20 Q142 36 160 20 Q180 38 198 20 Q218 35 248 20 L248 14 Q248 8 240 8 L60 8 Q52 8 52 14 Z"
                fill="url(#dripGold)"
              />

              {/* Bottom Tier */}
              <rect x="26" y="48" width="248" height="58" rx="18" fill="url(#cakeBottom)" stroke="#E8B4B8" strokeOpacity="0.3" />
              {/* Frosting Drips Bottom */}
              <path
                d="M26 62 Q48 78 68 62 Q90 80 112 62 Q136 82 158 62 Q182 80 206 62 Q230 78 274 62 L274 56 Q274 48 264 48 L36 48 Q26 48 26 56 Z"
                fill="url(#dripGold)"
              />

              {/* Pearl Dots */}
              {[50, 85, 120, 150, 180, 215, 250].map((cx) => (
                <circle key={cx} cx={cx} cy="96" r="3.2" fill="#F6D365" opacity="0.85" />
              ))}

              {/* Cake Stand Plate */}
              <ellipse cx="150" cy="112" rx="138" ry="12" fill="#F3D5C0" opacity="0.22" />
              <rect x="135" y="114" width="30" height="14" rx="4" fill="#E8B4B8" opacity="0.3" />
              <ellipse cx="150" cy="129" rx="58" ry="5" fill="#F6D365" opacity="0.28" />
            </svg>
          </div>

          {/* Wish Banner, Live Mic Status, or Fallback Controls */}
          <AnimatePresence mode="wait">
            {wished ? (
              <motion.div
                key="wished"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 space-y-3"
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-[#F6D365]/40 bg-[#F6D365]/15 px-4 py-1.5 text-sm font-medium text-[#FAF5F0]">
                  <Sparkles className="h-4 w-4 text-[#F6D365]" />
                  Make a Wish, Kolu! Happy Birthday!
                </div>
                <div>
                  <button
                    type="button"
                    onClick={relight}
                    className="inline-flex items-center gap-1.5 text-xs text-[#E8B4B8] underline underline-offset-4 hover:text-[#FAF5F0]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Relight candles
                  </button>
                </div>
              </motion.div>
            ) : micStatus === 'listening' ? (
              <motion.div
                key="mic-listening"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 flex flex-col items-center gap-2.5"
              >
                <div className="inline-flex items-center gap-2.5 rounded-full border border-[#F6D365]/40 bg-[#F6D365]/12 px-4 py-2 text-xs font-medium text-[#FAF5F0]">
                  <Mic className="h-3.5 w-3.5 animate-pulse text-[#F6D365]" />
                  <span>Listening… blow into your mic!</span>
                  {/* Live breath meter */}
                  <div className="h-1.5 w-14 overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#E8B4B8] to-[#F6D365] transition-all duration-75"
                      style={{ width: `${Math.max(8, breathLevel)}%` }}
                    />
                  </div>
                </div>
                <span className="text-[11px] text-[#F3D5C0]/55">
                  (Or swipe across the cake / tap each flame)
                </span>
              </motion.div>
            ) : micStatus === 'fallback' ? (
              <motion.div
                key="fallback-controls"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-5 flex flex-col items-center gap-2.5"
              >
                <button
                  type="button"
                  onClick={blowOutAll}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E8B4B8] to-[#F6D365] px-5 py-2.5 text-xs font-semibold text-[#090714] shadow-md transition active:scale-95"
                >
                  <Wind className="h-3.5 w-3.5" />
                  Blow Out Candles ({litCount} left)
                </button>
                <button
                  type="button"
                  onClick={() => void startMic()}
                  className="inline-flex items-center gap-1 text-[11px] text-[#E8B4B8]/80 underline underline-offset-4 hover:text-[#FAF5F0]"
                >
                  <Mic className="h-3 w-3" />
                  Try microphone instead
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="mic-requesting"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-5 flex flex-col items-center gap-2"
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-[#E8B4B8]/30 bg-white/5 px-4 py-2 text-xs text-[#F3D5C0]">
                  <Mic className="h-3.5 w-3.5 animate-pulse text-[#E8B4B8]" />
                  Starting microphone… allow access to blow out candles
                </div>
                <span className="text-[11px] text-[#F3D5C0]/55">
                  (Or swipe across the cake / tap any flame)
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
