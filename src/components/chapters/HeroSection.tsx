import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ChevronDown, Heart, Sparkles } from 'lucide-react';
import { birthdayConfig } from '../../data/birthdayConfig';

function getTimeDiff(sinceISO: string) {
  const start = new Date(sinceISO).getTime();
  const now = Date.now();
  const totalSeconds = Math.max(0, Math.floor((now - start) / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

export function HeroSection() {
  const containerRef = useRef<HTMLElement | null>(null);
  const [lineIndex, setLineIndex] = useState(0);
  const [elapsed, setElapsed] = useState(() => getTimeDiff(birthdayConfig.togetherSinceISO));

  // GSAP choreographed hero entrance
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.14,
        ease: 'power3.out',
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  // Live "Every Second With You" ticker
  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsed(getTimeDiff(birthdayConfig.togetherSinceISO));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Rotating poetic line
  useEffect(() => {
    const id = window.setInterval(() => {
      setLineIndex((prev) => (prev + 1) % birthdayConfig.hero.poeticLines.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative flex min-h-dvh flex-col items-center justify-center px-5 pt-20 pb-14 text-center"
    >
      {/* Rotating Constellation Orbit Rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
          className="h-[340px] w-[340px] rounded-full border border-dashed border-[#E8B4B8]/18 sm:h-[480px] sm:w-[480px]"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-8 rounded-full border border-[#F6D365]/15"
        />
        <div className="absolute inset-16 rounded-full bg-gradient-to-br from-[#E8B4B8]/14 via-[#7C3AED]/10 to-transparent blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-xl">
        <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-[#E8B4B8]/30 bg-white/[0.04] px-4 py-1.5 text-[11px] font-medium tracking-[0.22em] text-[#F3D5C0] uppercase backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-[#F6D365]" />
          {birthdayConfig.hero.eyebrow}
        </div>

        <h1 className="hero-stagger mt-6 font-serif text-5xl font-semibold leading-[1.06] tracking-tight sm:text-7xl">
          <span className="block text-[#FAF5F0]">Happy Birthday,</span>
          <span className="text-rosegold-shimmer mt-1 block italic">
            {birthdayConfig.recipientName} ✨
          </span>
        </h1>

        <p className="hero-stagger mx-auto mt-5 max-w-md text-sm leading-relaxed text-[#F3D5C0]/85 sm:text-base">
          {birthdayConfig.hero.subtitle}
        </p>

        {/* Rotating Whisper Line */}
        <div className="hero-stagger mt-5 flex min-h-[2.5rem] items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={lineIndex}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45 }}
              className="font-hand text-2xl text-[#E8B4B8]"
            >
              “{birthdayConfig.hero.poeticLines[lineIndex]}”
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Live Relationship / Memory Ticker */}
        <div className="hero-stagger glass-card mx-auto mt-7 max-w-md rounded-3xl px-4 py-4 sm:px-6">
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium tracking-[0.18em] text-[#E8B4B8] uppercase">
            <Heart className="h-3 w-3 fill-[#E8B4B8] text-[#E8B4B8]" />
            Every Second Celebrating You
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {[
              { label: 'Days', value: elapsed.days },
              { label: 'Hours', value: elapsed.hours },
              { label: 'Mins', value: elapsed.minutes },
              { label: 'Secs', value: elapsed.seconds },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/8 bg-white/[0.03] py-2.5"
              >
                <div className="font-serif text-2xl font-semibold text-[#FAF5F0] tabular-nums sm:text-3xl">
                  {String(item.value).padStart(2, '0')}
                </div>
                <div className="text-[10px] tracking-wider text-[#F3D5C0]/65 uppercase">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll Down Cue */}
      <motion.a
        href="#cake"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 mt-10 inline-flex flex-col items-center gap-1 text-xs font-medium text-[#E8B4B8]/85"
      >
        <span>Scroll into your night</span>
        <ChevronDown className="h-4 w-4" />
      </motion.a>
    </section>
  );
}
