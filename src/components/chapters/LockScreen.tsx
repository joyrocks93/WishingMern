import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Delete, Heart, LockKeyhole, Sparkles } from 'lucide-react';
import { birthdayConfig } from '../../data/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';
import { useCelebration } from '../canvas/CelebrationCanvas';

interface LockScreenProps {
  onUnlock: () => void;
}

export function LockScreen({ onUnlock }: LockScreenProps) {
  const { launchFireworks, launchConfetti } = useCelebration();
  const [digits, setDigits] = useState<string>('');
  const [shake, setShake] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimerRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);

  const targetCode = birthdayConfig.passcode.code;

  const triggerUnlock = () => {
    if (unlocking) return;
    setUnlocking(true);
    void soundEngine.startPlaylist(
      birthdayConfig.soundtrack.tracks,
      birthdayConfig.soundtrack.autoSwitchByChapter
    );
    soundEngine.playUnlockChord();
    launchFireworks(4);
    launchConfetti();
    window.setTimeout(onUnlock, 850);
  };

  const handleDigit = (d: string) => {
    if (unlocking || digits.length >= 4) return;
    const next = digits + d;
    setDigits(next);
    soundEngine.playChime(Number(d));

    if (next.length === 4) {
      if (next === targetCode) {
        triggerUnlock();
      } else {
        soundEngine.playErrorTap();
        setShake(true);
        window.setTimeout(() => {
          setShake(false);
          setDigits('');
        }, 520);
      }
    }
  };

  const handleBackspace = () => {
    if (unlocking || digits.length === 0) return;
    setDigits((prev) => prev.slice(0, -1));
  };

  // Hold-my-heart romantic unlock (1.3s hold)
  const startHold = () => {
    if (unlocking) return;
    holdStartRef.current = performance.now();
    soundEngine.playChime(2);

    const tick = () => {
      const elapsed = performance.now() - holdStartRef.current;
      const progress = Math.min(100, (elapsed / 1300) * 100);
      setHoldProgress(progress);
      if (progress >= 100) {
        holdTimerRef.current = null;
        triggerUnlock();
      } else {
        holdTimerRef.current = window.requestAnimationFrame(tick);
      }
    };
    holdTimerRef.current = window.requestAnimationFrame(tick);
  };

  const stopHold = () => {
    if (holdTimerRef.current !== null) {
      window.cancelAnimationFrame(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (!unlocking) {
      setHoldProgress(0);
    }
  };

  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) {
        window.cancelAnimationFrame(holdTimerRef.current);
      }
    };
  }, []);

  const padKeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <motion.div
      key="lock-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.08, filter: 'blur(12px)' }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-20 flex min-h-dvh flex-col items-center justify-center px-5 py-8 text-center"
    >
      {/* Ambient Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E8B4B8]/12 blur-3xl animate-pulse-glow"
      />

      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7 }}
        className="glass-card relative w-full max-w-sm rounded-3xl px-6 py-7 sm:px-8"
      >
        {/* Crest */}
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E8B4B8]/30 bg-gradient-to-br from-[#E8B4B8]/20 to-[#F6D365]/15 shadow-inner">
          <LockKeyhole className="h-6 w-6 text-[#F3D5C0]" />
        </div>

        <p className="text-[11px] font-medium tracking-[0.25em] text-[#E8B4B8] uppercase">
          Private Sky • For {birthdayConfig.recipientName}
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#FAF5F0]">
          Unlock Your Surprise
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-[#F3D5C0]/75">
          {birthdayConfig.passcode.riddlePrompt}
        </p>

        {/* 4-dot passcode indicator */}
        <motion.div
          animate={shake ? { x: [-10, 10, -8, 8, -4, 4, 0] } : { x: 0 }}
          transition={{ duration: 0.45 }}
          className="my-5 flex items-center justify-center gap-4"
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < digits.length;
            return (
              <motion.div
                key={idx}
                animate={filled ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                className={`flex h-4 w-4 items-center justify-center rounded-full border transition-all duration-200 ${
                  filled
                    ? 'border-[#F6D365] bg-gradient-to-br from-[#E8B4B8] to-[#F6D365] shadow-[0_0_14px_rgba(246,211,101,0.65)]'
                    : 'border-[#E8B4B8]/35 bg-white/5'
                }`}
              />
            );
          })}
        </motion.div>

        {/* Keypad */}
        <div className="mx-auto grid max-w-[240px] grid-cols-3 gap-2.5">
          {padKeys.map((k) => (
            <motion.button
              key={k}
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => handleDigit(k)}
              className="flex h-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] font-sans text-lg font-medium text-[#FAF5F0] transition hover:border-[#E8B4B8]/40 hover:bg-[#E8B4B8]/12 active:bg-[#E8B4B8]/20"
            >
              {k}
            </motion.button>
          ))}
          <div />
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => handleDigit('0')}
            className="flex h-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] font-sans text-lg font-medium text-[#FAF5F0] transition hover:border-[#E8B4B8]/40 hover:bg-[#E8B4B8]/12"
          >
            0
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={handleBackspace}
            aria-label="Backspace"
            className="flex h-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-[#E8B4B8] transition hover:bg-white/10"
          >
            <Delete className="h-4 w-4" />
          </motion.button>
        </div>

        <p className="mt-4 text-[11px] text-[#F3D5C0]/65">
          {birthdayConfig.passcode.hint}
        </p>

        {/* Romantic Hold-to-Unlock Alternative */}
        <div className="mt-5 border-t border-white/10 pt-4">
          <div className="relative mx-auto inline-flex flex-col items-center">
            <motion.button
              type="button"
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              whileTap={{ scale: 0.95 }}
              style={{ touchAction: 'none' }}
              className="relative flex h-16 w-16 select-none items-center justify-center rounded-full border border-[#E8B4B8]/35 bg-[#1E1436]/80 text-[#E8B4B8] shadow-[0_0_25px_rgba(232,180,184,0.2)]"
              aria-label="Press and hold heart to unlock"
            >
              {/* Circular SVG progress */}
              <svg className="pointer-events-none absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r="29"
                  fill="none"
                  stroke="rgba(232, 180, 184, 0.15)"
                  strokeWidth="2.5"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="29"
                  fill="none"
                  stroke="url(#heartGrad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={182.2}
                  strokeDashoffset={182.2 - (182.2 * holdProgress) / 100}
                />
                <defs>
                  <linearGradient id="heartGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#E8B4B8" />
                    <stop offset="100%" stopColor="#F6D365" />
                  </linearGradient>
                </defs>
              </svg>

              <Heart
                className={`h-6 w-6 transition-transform duration-200 ${
                  holdProgress > 0 ? 'scale-110 fill-[#E8B4B8] text-[#E8B4B8]' : 'animate-pulse text-[#E8B4B8]'
                }`}
              />
            </motion.button>
            <span className="mt-2 flex items-center gap-1 text-[11px] font-medium text-[#F3D5C0]/80">
              <Sparkles className="h-3 w-3 text-[#F6D365]" />
              {unlocking ? 'Opening your sky...' : 'Hold my heart to enter'}
            </span>
          </div>
        </div>

        <AnimatePresence>
          {unlocking && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-3xl bg-[#090714]/65 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.7 }}
                animate={{ scale: 1.1 }}
                className="flex flex-col items-center gap-2"
              >
                <Sparkles className="h-9 w-9 text-[#F6D365]" />
                <span className="font-serif text-2xl text-[#FAF5F0]">
                  Happy Birthday, {birthdayConfig.recipientName} ✨
                </span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
